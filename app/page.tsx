import type { Metadata } from "next";
import Link from "next/link";
import ChecklistClient from "@/components/PackingChecklist";
import { faqs } from "@/lib/faqs-data";
import { defaultOTSPackingList } from "@/lib/packing-list-data";

export const metadata: Metadata = {
  title: "Air Force OTS Packing List & Checklist (2026)",
  description:
    "Interactive Air Force OTS packing checklist covering required documents, required gear, and recommended items, current to the CAO 27 March 2026 Orientation Guide.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "OTS Packing Checklist — Air Force Officer Training School",
    description:
      "Interactive Air Force OTS packing checklist covering required documents, required gear, and recommended items.",
    url: "/",
  },
};

export default function ChecklistPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Air Force OTS Packing Checklist",
    description:
      "Required and recommended items to bring to Air Force Officer Training School.",
    itemListElement: defaultOTSPackingList
      .map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.item_name,
        url: `https://otspackinglist.com/#${item.id}`,
      })),
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.slice(0, 6).map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <main
      id="main-content"
      className="max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-10"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <ChecklistClient />
      <p className="mt-6 px-1 text-sm text-slate-600">
        Going to Warrant Officer Training School?{" "}
        <Link href="/warrant-officer" className="font-semibold text-blue-800">Use the Air Force warrant officer packing list</Link>.
      </p>
    </main>
  );
}
