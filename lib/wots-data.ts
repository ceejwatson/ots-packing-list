import { defaultOTSPackingList, type PackingItem } from './packing-list-data';

// Quantities follow Appendix 1 of Execution Order 27-01 (4 June 2026). Where the
// October 2025 WOTS Reporting Guide differs, the newer order wins.
export type WotsItem = Omit<PackingItem, 'is_packed'>;
export type WotsGroup = { id: string; short: string; heading: string; intro: string; items: WotsItem[] };

const otsItems = new Map(defaultOTSPackingList.map(i => [i.id, i]));

/** Reuses an OTS item's name, photo and store link. Its id stays the same so Amazon clicks add up in one place. */
function shared(id: string, quantity: number, notes?: string, extra: Partial<WotsItem> = {}): WotsItem {
  const base = otsItems.get(id);
  if (!base) throw new Error(`Unknown OTS item: ${id}`);
  return { ...base, category: 'Required', seasonal: undefined, section: undefined, quantity, notes, ...extra };
}
const own = (id: string, item_name: string, quantity: number, notes?: string, extra: Partial<WotsItem> = {}): WotsItem =>
  ({ id: `wots-${id}`, category: 'Required', item_name, quantity, notes, ...extra });
const doc = (id: string, name: string, notes?: string) => own(id, name, 1, notes, { category: 'Documents' });
/** Not counted toward the required total: seasonal, optional or only for some candidates. */
const maybe: Partial<WotsItem> = { category: 'Recommended' };
const range = (min: number, max: number, more = '') => `Min: ${min}, Recommended: ${max}${more && ` - ${more}`}`;

export const wotsGroups: WotsGroup[] = [
  {
    id: 'documents', short: 'Documents', heading: 'Required documents', intro: 'The Reporting Guide also asks you to upload these to the WOTS SharePoint folder.',
    items: [
      doc('orders', 'Copy of orders', 'Include amendments if you have any'),
      doc('cac', 'Common Access Card (CAC)', 'Must stay current through graduation'),
      doc('sgli', 'SGLI'),
      doc('vred', 'vRED', 'Record of Emergency Data'),
      doc('dd-2983', 'DD Form 2983'),
      doc('orientation-form', 'WOTS Orientation Form', 'Completed'),
      doc('asims', 'ASIMS / MyIMR'),
      doc('pfa', 'Physical Fitness Assessment', 'Must be current and passing'),
    ],
  },
  {
    id: 'utility-uniform', short: 'OCP uniform', heading: 'Utility uniform (OCP)', intro: 'No rank, unit, morale or MAJCOM patches.',
    items: [
      shared('coyote-brown-boots', 1, range(1, 2)),
      shared('ocp-pants', 2, range(2, 4)),
      shared('ocp-blouse', 2, range(2, 4, 'With Velcro')),
      shared('ocp-patrol-cap', 1, range(1, 2, 'Patrol style only')),
      shared('rigger-belt-tan-499', 1),
      shared('blousing-straps', 2, range(2, 4)),
      shared('coyote-brown-crew-neck-t-shirts', 5, range(5, 7)),
      own('ecwcs', 'Cold weather jacket (ECWCS / Gore-Tex)', 1, 'Extreme Cold Weather Clothing System', { aafes_only: true }),
      shared('coyote-brown-or-dla-green-ocp-socks', 5, range(5, 7)),
      shared('gloves', 1, range(1, 2, 'Black or coyote brown. Consider 1 work pair and 1 warm pair; the warm pair is required for October–March classes')),
      shared('name-tapes', 3, range(3, 4, 'Spice brown print on OCP, hook & loop')),
      shared('service-tapes', 2, range(2, 3, 'Spice brown print on OCP, hook & loop'), { item_name: 'US Air Force tapes (1" wide)' }),
      shared('us-flag-patch', 2, range(2, 3, 'Spice brown, embroidered, hook & loop')),
    ],
  },
  {
    id: 'winter', short: 'Winter', heading: 'Required for October–March classes', intro: 'Bring these if any of your training dates fall between October and March. They are not counted in your progress.',
    items: [
      shared('ocp-fleece-jacket', 1, 'Coyote brown', maybe),
      shared('watch-cap', 1, range(1, 2, 'Black or coyote brown'), maybe),
    ],
  },
  {
    id: 'pt-gear', short: 'PT gear', heading: 'Physical training gear', intro: 'Expect physical training six days a week.',
    items: [
      shared('running-shoes', 1, range(1, 2)),
      shared('pt-shorts', 3, range(3, 5, 'Air Force PTG')),
      shared('pt-shirts', 3, range(3, 5, 'Air Force PTG')),
      shared('pt-pants', 1, 'Air Force PTG running pants'),
      shared('pt-jacket', 1, 'Air Force PTG'),
      shared('pt-socks', 5, range(5, 7), { item_name: 'Running socks' }),
    ],
  },
  {
    id: 'service-uniform', short: 'Service uniform', heading: 'Service uniform', intro: 'Get alterations done before you leave. The Reporting Guide warns of a five-week turnaround at Maxwell.',
    items: [
      shared('black-dress-oxford-shoes', 1, 'Plain toe. High heels are not authorized'),
      shared('officer-service-coat', 1, 'Dark braid and epaulets attached'),
      shared('blues-pants-skirt', 1, 'Wool or polyester, with at least 1 wool', { item_name: 'Blues pants' }),
      shared('long-sleeve-blues-shirt', 1, range(1, 2)),
      shared('short-sleeve-blues-shirt', 1, range(1, 2)),
      shared('flight-cap', 1, 'With silver lining'),
      shared('blues-necktie-tab', 1),
      shared('blue-belt-with-chrome-buckle', 1),
      shared('white-v-neck-undershirts', 2, range(2, 3), { item_name: 'Undershirts' }),
      shared('black-dress-socks', 2, range(2, 4)),
      shared('shirt-garters', 1),
      shared('blues-name-tag', 1),
      shared('service-dress-name-tag', 1),
      shared('us-officer-lapel-pins', 1, 'Set of 2 for the service coat'),
      shared('metal-rank-insignia', 3, 'WO1 or WO2, for the service coat epaulets and flight cap. Sold at Maxwell AFB', { item_name: 'Metal warrant officer rank' }),
      shared('ribbon-rack', 1),
    ],
  },
  {
    id: 'hygiene', short: 'Hygiene', heading: 'Personal and hygiene items', intro: 'Bring a 60-day supply of toiletries. The Reporting Guide says options on base are limited.',
    items: [
      own('toothbrush', 'Toothbrush and toothpaste', 1, 'Nonelectric toothbrush', { amazon_search: 'manual toothbrush and toothpaste set' }),
      shared('shampoo-and-conditioner', 1),
      shared('hard-soap-with-case-or-shower-gel', 1, undefined, { item_name: 'Body wash' }),
      own('deodorant', 'Deodorant', 1, undefined, { amazon_search: 'deodorant multipack' }),
      own('razors', 'Disposable razors', 1, undefined, { amazon_search: 'disposable razors' }),
      shared('shaving-cream-or-gel', 1, undefined, { item_name: 'Shaving cream' }),
      own('mens-underwear', 'Boxers or briefs', 6, 'Cotton, black or white', { section: 'Mens', amazon_search: 'mens black cotton boxer briefs 6 pack' }),
      own('womens-underwear', 'Underwear', 6, 'Cotton, black or white, non-thong, conservative style', { section: 'Womens', amazon_search: 'womens black cotton briefs underwear 6 pack' }),
      own('sports-bras', 'Sports bras', 6, 'Black or white', { section: 'Womens', amazon_search: 'womens black sports bras 6 pack' }),
      shared('wristwatch', 1, 'Smart watches are authorized'),
      own('towels', 'Towels', 2, 'No larger than 24" wide by 44" long', { amazon_search: 'bath towels 24 x 44 set' }),
      shared('towels-and-washcloths', 1, 'Or a loofah', { item_name: 'Hand towel and washcloth' }),
      shared('shower-shoes-flip-flops', 1, undefined, { item_name: 'Shower shoes' }),
      shared('mesh-laundry-bag', 1),
      shared('laundry-detergent', 1),
      own('dryer-sheets', 'Dryer sheets', 1, undefined, { amazon_search: 'dryer sheets' }),
    ],
  },
  {
    id: 'additional', short: 'Additional', heading: 'Additional items', intro: 'WOTS notes that this supply list can change.',
    items: [
      own('cash', 'Cash', 1, '$100'),
      shared('laptop', 1, 'A personal device is recommended. Many government laptops block commercial Wi-Fi and video calls'),
      shared('surge-protector-power-strip', 1, undefined, { item_name: 'Surge protector' }),
      own('headphones', 'Headphones', 1, undefined, { amazon_search: 'wired headphones with microphone for laptop' }),
      own('waterproof-case', 'Waterproof case for electronics', 1, 'For bad weather', { amazon_search: 'waterproof laptop case' }),
      own('pens', 'Black and blue ballpoint pens', 1, undefined, { amazon_search: 'black and blue ballpoint pens' }),
      shared('notepaper-pocket-notebook', 1, undefined, { item_name: 'Notepaper and pocket notebook' }),
      shared('toiletry-bag', 1),
      shared('combination-lock', 1, 'Combination style only'),
    ],
  },
  {
    id: 'if-needed', short: 'Optional', heading: 'Optional or if it applies to you', intro: 'These are not counted in your progress.',
    items: [
      own('dd-1172-2', 'DD Form 1172-2', 1, 'If applicable', maybe),
      own('shaving-waiver', 'Shaving waiver', 1, 'If applicable', maybe),
      shared('prescription-eyeglasses', 1, 'As needed', { ...maybe, item_name: 'Eyeglasses' }),
      shared('eyeglass-strap', 1, 'Needed if you wear glasses, which must be secured during physical and field events', maybe),
      shared('feminine-hygiene-supplies', 1, 'As needed, 60-day supply', { ...maybe, section: 'Womens' }),
      shared('strong-hold-hairspray-or-gel', 1, 'As needed, 60-day supply', { ...maybe, item_name: 'Hairspray or gel' }),
      shared('hair-ties-and-bobby-pins', 1, 'Optional. Same color as your hair', { ...maybe, section: 'Womens', item_name: 'Hair bands and bobby pins' }),
      own('bra-underwire', 'Bra underwire', 2, 'Optional', { ...maybe, section: 'Womens' }),
      own('spandex', 'Spandex or tights', 3, 'Optional. Plain black', { ...maybe, amazon_search: 'plain black compression tights' }),
      own('thermals', 'Thermal underwear', 1, 'Optional', { ...maybe, amazon_search: 'thermal underwear set' }),
      own('hairbrush', 'Hairbrush or comb', 1, 'Optional', { ...maybe, amazon_search: 'hairbrush and comb' }),
      shared('lightweight-blue-jacket', 1, 'In the October 2025 Reporting Guide but not in the newer class 27-01 order. Ask WOTS if you need it', maybe),
    ],
  },
];

export const wotsSources = [
  { title: 'WOTS class 27-01 order', detail: 'PDF, 4 June 2026. The packing list is Appendix 1', url: 'https://www.afaccessionscenter.af.mil/Portals/78/WOTS/WOTS2701%20EXORD.pdf' },
  { title: 'WOTS Reporting Guide', detail: 'PDF, October 2025. Travel, lodging, arrival and packing', url: 'https://www.afaccessionscenter.af.mil/Portals/78/WOTS/Documents/WOTS%20Reporting%20Guide%20-%20Oct%202025.pdf' },
  { title: 'Official WOTS website', detail: 'Check here for a newer order for your class', url: 'https://www.afaccessionscenter.af.mil/Holm-Center/WOTS/' },
];

/** Every answer comes from the two documents above. */
export const wotsFaqs = [
  { question: 'What should I bring to Air Force Warrant Officer Training School?', answer: 'Bring your required documents, OCP uniforms, Air Force PT gear, service dress uniform, a 60-day supply of toiletries, a laptop, a combination lock and $100 in cash. The checklist above has the minimum and recommended quantity of each uniform item.' },
  { question: 'How long is Air Force WOTS, and where is it?', answer: 'WOTS is an eight-week, in-residence course at Maxwell Air Force Base in Montgomery, Alabama.' },
  { question: 'What do I wear on the first day of WOTS?', answer: 'Wear OCPs without rank or unit, morale or MAJCOM patches. You need the American flag patch, name tapes and US Air Force tapes. Report to Bldg 1430 at 0800 on Day of Training 1.' },
  { question: 'Do I need a laptop for WOTS?', answer: 'You need a laptop or similar device that can run video calls and word processing. WOTS recommends a personal device, because many government laptops have restrictions that interfere with commercial Wi-Fi and video conferencing. A laptop is on the packing list.' },
  { question: 'Can I wear a smart watch at WOTS?', answer: 'Yes. The packing list says smart watches are authorized.' },
  { question: 'Can I buy uniforms after I arrive?', answer: 'Military Clothing Sales is available during the course, but you are still expected to report with serviceable uniform combinations. Get alterations done early: the Reporting Guide warns of a five-week turnaround at Maxwell.' },
  { question: 'What is on the WOTS fitness assessment?', answer: 'The class 27-01 order lists waist-to-height ratio, push-ups, sit-ups and a 2.0 mile run. Expect an unofficial assessment within a week of arrival and another at the end of training, which you must pass. Alternate components are not offered.' },
  { question: 'Is WOTS the same as Army WOCS or Air Force OTS?', answer: 'No. WOTS trains Air Force warrant officers. WOCS is the Army warrant officer school, and OTS is the Air Force Officer Training School. Each has its own packing list.' },
];

export const wotsItems = wotsGroups.flatMap(g => g.items);
