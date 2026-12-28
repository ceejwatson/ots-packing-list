import type { Metadata } from "next";
import Link from "next/link";
import WotsChecklist from "@/components/WotsChecklist";
import { wotsItems } from "@/lib/wots-data";

const url = "https://otspackinglist.com/warrant-officer";
const title = "Air Force Warrant Officer Packing List: WOTS Checklist (2026)";
const description =
  "Air Force Warrant Officer Training School (WOTS) packing list for Maxwell AFB: documents, uniforms, PT gear and hygiene items, with minimum and recommended quantities from the class 27-01 order.";
const order = "https://www.afaccessionscenter.af.mil/Portals/78/WOTS/WOTS2701%20EXORD.pdf";
const guide = "https://www.afaccessionscenter.af.mil/Portals/78/WOTS/Documents/WOTS%20Reporting%20Guide%20-%20Oct%202025.pdf";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/warrant-officer" },
  openGraph: { title, description, url: "/warrant-officer" },
};

const reporting = [
  ["Where and when", "Report to WOTS, Bldg 1430, Maxwell AFB, at 0800 on Day of Training 1. Eat breakfast first."],
  ["What to wear", "OCPs without rank or unit, morale or MAJCOM patches. You need your flag patch, name tapes and Air Force tapes."],
  ["Driving", "Park behind Bldg 1433. If you stayed at the University Inn, check out before you report."],
  ["72-hour bag", "If you fly, carry on one complete OCP uniform, one complete PT uniform, your laptop and your toiletry bag in case your luggage is lost."],
  ["Fitness", "Arrive able to run 2+ miles. The ruck pace is under 18 minutes per mile with 35 pounds."],
];

export default function WarrantOfficerPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: title,
      numberOfItems: wotsItems.length,
      itemListElement: wotsItems.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.item_name })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Checklist", item: "https://otspackinglist.com/" },
        { "@type": "ListItem", position: 2, name: "Warrant Officer", item: url },
      ],
    },
  ];

  return (
    <main id="main-content" className="max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h1 className="text-[32px] font-bold leading-9 tracking-tight text-slate-900">Warrant Officer packing list</h1>
      <p className="mt-2 text-[15px] leading-6 text-slate-600">
        What to bring to Air Force Warrant Officer Training School (WOTS) at Maxwell AFB, Alabama. Going to
        Officer Training School instead? <Link href="/" className="font-semibold text-blue-800">Use the OTS checklist</Link>.
      </p>
      <p className="mb-5 mt-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
        Based on the <a href={order} target="_blank" rel="noopener noreferrer" className="font-semibold underline">class 27-01 order</a> (4 June 2026)
        and the <a href={guide} target="_blank" rel="noopener noreferrer" className="font-semibold underline">October 2025 Reporting Guide</a>.
        WOTS can change the list for each class, so check it against your own class order before you pack.
      </p>

      <WotsChecklist />

      <section className="mt-8" aria-labelledby="reporting-heading">
        <h2 id="reporting-heading" className="px-1 text-xl font-bold tracking-tight text-slate-900">Reporting to WOTS</h2>
        <dl className="surface mt-2 divide-y divide-slate-100 px-4">
          {reporting.map(([term, text]) => (
            <div key={term} className="py-3">
              <dt className="text-[15px] font-medium text-slate-900">{term}</dt>
              <dd className="mt-0.5 text-[13px] leading-5 text-slate-500">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <p className="mt-6 px-1 text-xs leading-5 text-slate-500">
        This list is for the Air Force. Army warrant officer candidates attend a different school (WOCS) with its own list.
        Independent resource, not an official Department of the Air Force site.
      </p>
    </main>
  );
}
