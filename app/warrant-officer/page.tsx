import type { Metadata } from "next";
import Link from "next/link";
import WotsChecklist from "@/components/WotsChecklist";
import PrintButton from "@/components/PrintButton";
import { wotsFaqs, wotsItems, wotsSources } from "@/lib/wots-data";

const url = "https://otspackinglist.com/warrant-officer";
const title = "WOTS Packing List 2026: Air Force Warrant Officer Checklist";
const description =
  "What to bring to Air Force Warrant Officer Training School (WOTS): free checklist of documents, uniforms, PT gear and quantities, plus official guides.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/warrant-officer" },
  openGraph: { type: "website", siteName: "OTS Packing List", locale: "en_US", title, description, url: "/warrant-officer" },
  twitter: { card: "summary_large_image", title, description },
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
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: wotsFaqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ];

  return (
    <main id="main-content" className="max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h1 className="text-[32px] font-bold leading-9 tracking-tight text-slate-900">Air Force Warrant Officer packing list (WOTS)</h1>
      <p className="mt-2 text-[15px] leading-6 text-slate-600">
        What to bring to Warrant Officer Training School at Maxwell AFB, Alabama. Check items off as you pack
        and your progress saves on this device. Going to
        Officer Training School instead? <Link href="/" className="font-semibold text-blue-800">Use the OTS checklist</Link>.
      </p>
      <p className="mb-5 mt-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
        Based on the class 27-01 order (4 June 2026) and the October 2025 Reporting Guide. WOTS can change the list
        for each class, so check it against your own class order before you pack.
      </p>

      <section className="mb-5" aria-labelledby="guides-heading">
        <h2 id="guides-heading" className="px-1 text-xl font-bold tracking-tight text-slate-900">Official WOTS guides</h2>
        <ul className="surface mt-2 divide-y divide-slate-100">
          {wotsSources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-between gap-4 px-4 py-3 hover:bg-slate-50">
                <span>
                  <span className="block text-[15px] font-semibold text-blue-800">{s.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-5 text-slate-500">{s.detail}</span>
                </span>
                <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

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
      <section className="mt-8" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="px-1 text-xl font-bold tracking-tight text-slate-900">Warrant officer training FAQs</h2>
        <div className="surface mt-2 divide-y divide-slate-100 px-4">
          {wotsFaqs.map((f) => (
            <div key={f.question} className="py-3">
              <h3 className="text-[15px] font-medium text-slate-900">{f.question}</h3>
              <p className="mt-0.5 text-[13px] leading-5 text-slate-500">{f.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 print:hidden"><PrintButton /></div>
      <p className="mt-6 px-1 text-xs leading-5 text-slate-500">
        This list is for the Air Force. Army warrant officer candidates attend a different school (WOCS) with its own list.
        Independent resource, not an official Department of the Air Force site.
      </p>
    </main>
  );
}
