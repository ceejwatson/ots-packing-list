import { defaultOTSPackingList } from './packing-list-data';

export const SITE = 'https://otspackinglist.com';
export type Pin = { id: string; kicker: string; title: string; lines: string[]; description: string; page: string };
export type Batch = {
  /** First publish day, YYYY-MM-DD. null means not approved: nothing in the batch goes out. */
  start: string | null;
  pins: Pin[];
};

/** Checklist names straight from the site, so a pin can never disagree with the list. */
function items(...ids: string[]): string[] {
  return ids.map(id => {
    const item = defaultOTSPackingList.find(i => i.id === id);
    if (!item) throw new Error(`Unknown checklist item: ${id}`);
    return item.item_name;
  });
}

const LIST = '/what-to-bring', HOME = '/', FAQ = '/faqs', REPORT = '/reporting', PRINT = '/print';

export const batches: Batch[] = [{
  start: '2026-12-23',
  pins: [
    { id: 'full-packing-list', kicker: 'Air Force OTS', title: 'The complete OTS packing list', page: HOME,
      lines: ['Required documents', 'Required gear and uniforms', 'Recommended extras', "Men's and women's items", 'Check items off as you pack'],
      description: 'Heading to Air Force Officer Training School? Use this free interactive OTS packing list to track documents, required gear and recommended items. Progress saves in your browser, no account needed.' },
    { id: 'documents-envelope', kicker: 'Documents', title: 'What goes in your OTS document envelope', page: LIST,
      lines: items('five-copies-of-orders', 'dd-form-2983', 'ots-form-1', 'af-form-56', 'record-of-emergency-data-vred'),
      description: 'Get your OTS paperwork in order before you travel. See which documents go in the envelope, which only apply to some trainees, and why your ID stays on you instead.' },
    { id: 'two-weeks-out', kicker: 'Deadlines', title: 'OTS countdown: the dates you cannot miss', page: REPORT,
      lines: ['14 days before: medical requirements in WINGS', '10 days before: pre-course assignments', '1 day before: in the Montgomery area by 11:59 pm', 'Day 1: report 0700 to 0730'],
      description: 'Key deadlines before Air Force OTS, counted from class start. Medical requirements close 14 days out, and pre-course assignments are due 10 days out.' },
    { id: 'break-in-shoes', kicker: 'Before you go', title: 'Break these in before OTS', page: FAQ,
      lines: ['Running shoes: 2 pairs, already worn in', 'Coyote brown boots', 'Start weeks before you arrive', 'Brand new shoes lead to injuries'],
      description: 'Do not show up to Officer Training School with brand new shoes. Break in your running shoes and boots weeks before you report.' },
    { id: 'socks-and-shirts', kicker: 'How many?', title: 'How many socks and shirts to pack for OTS', page: LIST,
      lines: ['Coyote brown t-shirts: 5 to 7', 'OCP socks: 5 to 7 pairs', 'PT socks: 5 to 7 pairs', 'Black dress socks: 2 to 4 pairs', 'White V-necks: 2 to 3'],
      description: 'Minimum and recommended clothing quantities for Air Force OTS, from t-shirts to PT socks. See the full list with a quantity for every item.' },
    { id: 'hydration-pack', kicker: 'Required gear', title: 'Picking a hydration pack for OTS', page: HOME,
      lines: ['1.5 liters minimum', 'No bigger than 18 x 12 x 5 inches', 'Must have a document pouch', 'Pack electrolytes inside', 'Assembled and filled on Day 1'],
      description: 'Your OTS hydration pack has size and capacity rules. Check these requirements before you buy, and have it assembled and full of water when you report.' },
    { id: 'day-one-outfit', kicker: 'Day 1', title: 'What to wear on Day 1 of OTS', page: REPORT,
      lines: ['Solid-color collared shirt, tucked in', 'Khaki pants with a belt', 'Athletic shoes, laces tucked in', 'Men: arrive clean-shaven', 'Hydration pack, filled with water'],
      description: 'What to wear when you report to Air Force Officer Training School, plus the arrival window, base access and grooming details.' },
    { id: 'womens-list', kicker: "Women's items", title: "Women's packing list for Air Force OTS", page: LIST,
      lines: items('sports-bras', 'feminine-hygiene-supplies', 'hair-ties-and-bobby-pins', 'hair-bun-maker-kit', 'strong-hold-hairspray-or-gel', 'nude-hosiery'),
      description: "Women's items for Air Force Officer Training School, with quantities and which ones are required. Includes hair supplies that help keep a bun within regulations." },
    { id: 'mens-list', kicker: "Men's items", title: "Men's grooming list for Air Force OTS", page: LIST,
      lines: items('razor-and-spare-blades', 'shaving-cream-or-gel', 'aftershave-balm', 'razor-bump-treatment', 'travel-electric-shaver', 'hair-clippers'),
      description: "Men's grooming items for Air Force Officer Training School. See what is required, what is optional, and why a 60-day supply matters." },
    { id: 'winter-class', kicker: 'October to May', title: 'Extra gear for a cold-weather OTS class', page: HOME,
      lines: ['OCP fleece jacket in coyote brown', 'Watch cap: 1 to 2', 'Gloves: 1 warm pair, 1 work pair', 'Required October to May', 'Not needed June to September'],
      description: 'Reporting to OTS between October and May? These cold-weather items are required for your class and are easy to miss on a summer packing list.' },
    { id: 'pack-light', kicker: 'Packing tips', title: 'How to pack light for OTS', page: FAQ,
      lines: ['One large duffel and one backpack', 'Roll everything to save space', 'Remove all tags and trash first', 'Use ziplock bags to stay organized'],
      description: 'Packing for Officer Training School? Keep it to one duffel and a backpack. More packing tips and answers to common OTS questions inside.' },
    { id: 'small-things', kicker: 'Easy to forget', title: '7 small OTS items to double-check', page: LIST,
      lines: items('eyeglass-strap', 'blousing-straps', 'combination-lock', 'mouthguard', 'mesh-laundry-bag', 'flashlight', 'shirt-garters'),
      description: 'Small items on the Air Force OTS packing list that are easy to overlook. Check them off now so you are not hunting for them the night before you leave.' },
    { id: 'laptop-rules', kicker: 'Electronics', title: 'Do you need a laptop at OTS?', page: FAQ,
      lines: ['Yes, a laptop is mandatory', 'Mac computers are allowed', 'Bring a CAC reader', 'Your phone is needed for account login'],
      description: 'Laptops are mandatory at Air Force Officer Training School, and Macs are fine. See what else to bring for coursework and logging in.' },
    { id: 'cash-to-bring', kicker: 'Money', title: 'How much money to bring to OTS', page: FAQ,
      lines: ['Have at least $2,000 accessible', 'Pay setup can take weeks or months', 'Carry $200 to $300 in mixed bills', 'Covers uniforms, haircuts and the BX'],
      description: 'Pay setup can lag when you arrive at Officer Training School. Here is how much the guide recommends having available and why some cash helps.' },
    { id: 'glasses-rules', kicker: 'Eyewear', title: 'Wear glasses? Read this before OTS', page: FAQ,
      lines: ['Bring two pairs', 'Conservative frames only', 'Add a black eyeglass strap', 'No contact lenses during field events'],
      description: 'Glasses and contacts at Air Force OTS: how many pairs to bring, what frames to choose, and why contacts will not work for field events.' },
    { id: 'medicine-kit', kicker: 'Health', title: 'What medicine to bring to OTS', page: FAQ,
      lines: ['Prescriptions: 90-day supply', 'Keep them in original containers', 'Ibuprofen and Tylenol', 'Decongestants for week 2', 'Electrolyte mix'],
      description: 'What to pack for your health at Officer Training School, from a 90-day prescription supply to over-the-counter basics.' },
    { id: 'printable-checklist', kicker: 'Free printable', title: 'Printable Air Force OTS packing checklist', page: PRINT,
      lines: ['Every document and gear item', 'Quantities included', 'Check it off by hand', 'Free, no sign-up'],
      description: 'Prefer paper? Print a free Air Force OTS packing checklist with every document and gear item, then check things off as they go in the bag.' },
    { id: 'laundry-trick', kicker: 'Dorm life', title: 'The OTS laundry trick worth knowing', page: FAQ,
      lines: ['Put a mesh bag in your laundry bag', 'Fill the mesh bag all week', 'Wash and dry the whole bag', 'Laundry sheets work great'],
      description: 'An easy laundry routine for Officer Training School: keep a mesh bag inside your laundry bag, then wash the whole thing. More dorm tips inside.' },
    { id: 'family-guide', kicker: 'For families', title: 'Sending someone to OTS? What to expect', page: FAQ,
      lines: ['Core course is 60 training days', 'Phone time is limited', 'They get a mail address after arrival', 'Keep care packages small', 'Bring REAL ID to graduation'],
      description: 'For families of Air Force officer trainees: how long OTS lasts, when you can talk, how mail works and what to bring to graduation.' },
    { id: 'common-questions', kicker: 'OTS questions', title: 'Air Force OTS questions, answered', page: FAQ,
      lines: ['How long is it?', 'Can I bring my phone?', 'Are smart watches allowed?', 'Will I have roommates?', 'What is the daily schedule?'],
      description: 'Straight answers to common Air Force Officer Training School questions, from phones and roommates to daily schedules and fitness.' },
  ],
}];

export const allPins = batches.flatMap(b => b.pins);
export const pinLink = (pin: Pin) => `${SITE}${pin.page}?utm_source=pinterest&utm_campaign=${pin.id}`;
export const pinImage = (pin: Pin) => `${SITE}/pins/${pin.id}.png`;

const RELEASE_HOUR_UTC = 15; // Mid-morning US Central.

/** Pins already due, newest first. One pin a day from each approved batch's start date. */
export function duePins(now = Date.now(), list = batches): Array<{ pin: Pin; date: Date }> {
  return list.flatMap(({ start, pins }) => start === null ? [] : pins.map((pin, i) => ({ pin, date: new Date(Date.parse(`${start}T00:00:00Z`) + i * 86400000 + RELEASE_HOUR_UTC * 3600000) })))
    .filter(({ date }) => date.getTime() <= now)
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

const xml = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export function pinFeed(now = Date.now(), list = batches): string {
  const entries = duePins(now, list).map(({ pin, date }) => `<item><title>${xml(pin.title)}</title><link>${xml(pinLink(pin))}</link><guid isPermaLink="false">ots-pin-${pin.id}</guid><pubDate>${date.toUTCString()}</pubDate><description>${xml(pin.description)}</description><media:content url="${pinImage(pin)}" medium="image" type="image/png" width="1000" height="1500"/></item>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>OTS Packing List</title><link>${SITE}</link><description>Packing tips for Air Force Officer Training School</description>${entries.join('')}</channel></rss>\n`;
}
