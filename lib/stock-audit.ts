import { chunkAsins, getItemsAvailability } from "./paapi";
import { defaultOTSPackingList } from "./packing-list-data";
import { keyPrefix, redisPipeline, storeConfig } from "./store";

// Confirmed against live Creators API responses (not guessed).
const PURCHASABLE_TYPES = new Set(["IN_STOCK", "IN_STOCK_SCARCE"]);

export type AuditSummary = {
  checkedAt: string;
  total: number;
  ok: number;
  unverified: number;
  dead: Array<{ asin: string; name: string }>;
  unavailable: Array<{ asin: string; name: string; message?: string }>;
};

type AuditCounts = { totalAsins: number; okCount: number; unverifiedCount: number; dead: AuditSummary["dead"]; unavailable: AuditSummary["unavailable"] };

/** Keep the latest result for the dashboard. A storage failure must not lose the audit. */
async function saveSummary(r: AuditCounts) {
  if (!storeConfig()) return;
  const summary: AuditSummary = {
    checkedAt: new Date().toISOString(), total: r.totalAsins, ok: r.okCount, unverified: r.unverifiedCount,
    dead: r.dead.map(({ asin, name }) => ({ asin, name })),
    unavailable: r.unavailable.map(({ asin, name, message }) => ({ asin, name, message })),
  };
  try { await redisPipeline([["SET", `${keyPrefix()}:link-check`, JSON.stringify(summary)]]); }
  catch { console.warn("Link check finished but could not be saved"); }
}

/** Audits every Amazon product link through the Creators API. */
export async function runStockAudit() {
  const nameByAsin = new Map<string, string>();
  for (const item of defaultOTSPackingList) {
    if (item.amazon_asin) nameByAsin.set(item.amazon_asin, item.item_name);
  }
  const asins = [...nameByAsin.keys()];

  const batches = chunkAsins(asins, 10);
  const dead: Array<{ asin: string; name: string; error?: string }> = [];
  const unavailable: Array<{ asin: string; name: string; message?: string; rawType?: string }> = [];
  const unverified: Array<{ asin: string; name: string }> = [];
  const ok: string[] = [];
  const requestFailures: Array<{ batch: number; status: number; errors: unknown; sample?: unknown }> = [];

  for (let i = 0; i < batches.length; i++) {
    let result;
    try {
      result = await getItemsAvailability(batches[i]);
    } catch {
      throw new Error("Creators API call threw before returning a response");
    }

    // Creators API can return HTTP 200 with a mix of successful items and
    // per-item errors in the same batch — a non-empty requestErrors list
    // does NOT mean the whole batch is unusable. Log it for visibility,
    // but classify strictly per item below.
    if (!result.ok || result.requestErrors.length > 0) {
      requestFailures.push({
        batch: i,
        status: result.httpStatus,
        errors: result.requestErrors,
        sample: i === 0 ? result.rawSample : undefined,
      });
    }

    for (const item of result.items) {
      const name = nameByAsin.get(item.asin) ?? item.asin;
      if (item.found) {
        // Confirmed via live responses: purchasable listings come back as
        // either "IN_STOCK" or "IN_STOCK_SCARCE" ("Only N left in stock").
        // "OUT_OF_STOCK" ("Currently unavailable.") and "AVAILABLE_DATE"
        // (future/preorder availability) are genuinely not purchasable now.
        if (item.hasOffer && PURCHASABLE_TYPES.has(item.availabilityType ?? "")) {
          ok.push(name);
        } else {
          unavailable.push({
            asin: item.asin,
            name,
            message: item.availabilityMessage ?? "no buyable offer",
            rawType: item.hasOffer ? item.availabilityType : undefined,
          });
        }
      } else if (item.errorCode || item.errorMessage) {
        // Amazon named this specific ASIN in an error (ItemNotAccessible,
        // InvalidParameterValue, etc.) — a real, item-specific problem.
        dead.push({ asin: item.asin, name, error: item.errorMessage ?? item.errorCode });
      } else {
        // Not returned and not named in any error — the request-level
        // failure (bad token, throttling) means we don't know its status.
        unverified.push({ asin: item.asin, name });
      }
    }

    // Stay well under PA-API's default throttle between batches.
    if (i < batches.length - 1) await new Promise((r) => setTimeout(r, 1100));
  }

  const report = {
    totalAsins: asins.length,
    okCount: ok.length,
    dead,
    unavailable,
    unverifiedCount: unverified.length,
    requestFailures,
    note:
      unverified.length === asins.length
        ? "No item could be checked — this is a credentials or account-eligibility problem (Creators API reportedly requires 10 qualifying sales in the trailing 30 days), not evidence about individual product links."
        : unverified.length > 0
          ? `${unverified.length} item(s) could not be verified due to a request-level failure in their batch; see requestFailures. dead[] only lists items Amazon specifically flagged as inaccessible.`
          : undefined,
  };
  await saveSummary(report);
  return report;
}
