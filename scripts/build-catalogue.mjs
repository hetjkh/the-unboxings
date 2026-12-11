import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { blobImage } from './catalogue-source.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const snapshot = JSON.parse(await fs.readFile(path.join(root, 'data/catalogue-products.json'), 'utf8'));
const site = 'https://theunboxing.ae';
const TOTAL_PAGES = 28;
const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const products = new Map(snapshot.products.map((p) => [p.name.toLowerCase(), p]));
const images = new Map();
const used = new Map();
const categories = {
  'tech-electronics': 'Tech & electronics', 'office-essentials': 'Office essentials',
  'executive-gifts': 'Executive gifts', 'luxury-writing': 'Luxury writing', drinkware: 'Drinkware',
  'eco-collection': 'Eco collection', 'health-wellness': 'Health & wellness',
  'apparel-uniforms': 'Apparel & uniforms', aprons: 'Aprons', 'staff-id': 'Staff ID', keychains: 'Keychains',
  'awards-recognition': 'Awards & recognition', 'luxury-gifts': 'Luxury gifts',
  'travel-collection': 'Travel collection', 'packaging-solutions': 'Packaging solutions',
};
function product(name) {
  const record = products.get(name.toLowerCase());
  if (!record) throw new Error(`Missing live product: ${name}`);
  used.set(record.id, record);
  return record;
}
async function imageFor(record) {
  if (!images.has(record.image)) images.set(record.image, blobImage(record.image).then(buffer => `data:image/webp;base64,${buffer.toString('base64')}`));
  return images.get(record.image);
}
async function photo(name) {
  const record = product(name);
  return `<a class="product-photo" href="${site}/products/${escape(record.category)}" aria-label="Explore ${escape(record.name)}"><img src="${await imageFor(record)}" data-source="${escape(record.image)}" alt="${escape(record.name)}" decoding="sync"></a>`;
}
async function item(name, caption, reference, extraClass = '') {
  const record = product(name);
  return `<article class="product ${extraClass}">${await photo(name)}<div class="product-copy"><div class="product-meta"><span>${escape(categories[record.category] ?? 'Events & activations')}</span><span>${escape(reference)}</span></div><h3>${escape(record.name)}</h3><p>${escape(caption)}</p><a class="product-link" href="${site}/products/${escape(record.category)}">Explore collection ↗</a></div></article>`;
}

const pagesDir = path.join(root, 'public/catalouge/pages');
const localImageCache = new Map();
async function localImg(file) {
  if (!localImageCache.has(file)) {
    const buffer = await fs.readFile(path.join(pagesDir, file));
    localImageCache.set(file, `data:image/jpeg;base64,${buffer.toString('base64')}`);
  }
  return localImageCache.get(file);
}
async function matPhoto(file, alt, href = `${site}/br-materials`, className = 'mat-photo') {
  return `<a class="${className}" href="${href}" aria-label="${escape(alt)}"><img src="${await localImg(file)}" alt="${escape(alt)}" decoding="sync"></a>`;
}

const logoData = `data:image/svg+xml;base64,${(await fs.readFile(path.join(root, 'public/The-Unboxing.svg'))).toString('base64')}`;
const logo = `<img class="logo" src="${logoData}" alt="The Unboxing">`;
const coverHeroData = `data:image/jpeg;base64,${(await fs.readFile(path.join(root, 'public/catalouge/cover/marble-chess-hero.jpg'))).toString('base64')}`;
const pages = [];
const pageLabels = [];
function page(number, label, body, className = '', runningLabel = 'The selected collections') {
  pageLabels.push(label);
  const folio = `${String(number).padStart(2, '0')} / ${String(TOTAL_PAGES).padStart(2, '0')}`;
  if (className === 'cover' || className.startsWith('material-cover') || className === 'mat-immersive' || className === 'mat-crystal' || className === 'mat-crystal-gallery') {
    pages.push(`<div class="page-shell"><section class="sheet ${className}" id="page-${number}" aria-label="Page ${number}: ${escape(label)}">${body}</section></div>`);
    return;
  }
  pages.push(`<div class="page-shell"><section class="sheet ${className}" id="page-${number}" aria-label="Page ${number}: ${escape(label)}"><div class="running">${logo}<span>${escape(runningLabel)}</span></div><div class="page-body">${body}</div><footer class="folio"><span>The Unboxing</span><span>${escape(label)}</span><span>${folio}</span></footer></section></div>`);
}
function heading(kicker, title, description = '') {
  return `<header class="page-heading"><span class="kicker">${escape(kicker)}</span><h2>${title}</h2>${description ? `<p>${escape(description)}</p>` : ''}</header>`;
}
async function sectionCover(number, label, productName, kicker, title, blurb, captionTitle, caption, { fill = false } = {}) {
  const record = product(productName);
  const src = await imageFor(record);
  page(number, label, `
  <div class="material-cover-photo"><img src="${src}" data-source="${escape(record.image)}" alt="${escape(record.name)}" decoding="sync"></div>
  <div class="material-cover-content">
    <div class="material-cover-top">${logo}<span>Selected collections / Live edition</span></div>
    <div class="material-cover-center">
      <span class="kicker">${escape(kicker)}</span>
      <h2>${title}</h2>
      <p>${escape(blurb)}</p>
    </div>
    <div class="material-cover-foot">
      <p><b>${escape(captionTitle)}</b>${escape(caption)}</p>
      <span>${String(number).padStart(2, '0')} / ${String(TOTAL_PAGES).padStart(2, '0')}</span>
    </div>
  </div>
`, fill ? 'material-cover fill-photo' : 'material-cover contain-photo');
}

page(1, 'The art of giving', `
  <div class="cover-photo-full"><img src="${coverHeroData}" alt="Luxury marble chess set with gold accents" decoding="sync"></div>
  <div class="cover-content">
    <div class="running">${logo}<span>Product catalogue / Selected edition</span></div>
    <div class="page-body">
      <div class="cover-heading"><span class="kicker">Corporate gifts · Branded merchandise · Experiences</span><h1>Make it<em>memorable.</em></h1></div>
      <div class="cover-art"><span class="cover-aside">Considered objects. Lasting impressions.</span></div>
      <div class="cover-bottom"><p>A collection of thoughtful gifts,<br>designed around your brand.</p><p class="cover-caption"><b>Marble Chess Set</b>Black and white marble, gold accents — a different perspective.</p></div>
    </div>
    <footer class="folio"><span>The Unboxing</span><span>The art of giving</span><span>01 / ${String(TOTAL_PAGES).padStart(2, '0')}</span></footer>
  </div>
`, 'cover', 'Product catalogue / Selected edition');

page(2, 'Events & experiences', `
  ${heading('01 / Beyond the object', 'The gift is only<br><em>the beginning.</em>')}
  <div class="composition events-composition">
    <div class="event-story"><div class="event-intro"><p class="editorial-quote">We start with<br>your story.</p><p>From corporate gifts to experiences people take part in, The Unboxing brings together concept, design, customization and presentation.</p><p style="margin-top:5mm">Create a moment that feels personal. Give people a story to take home.</p></div>${await item('Gift Selection Bar', 'A curated gifting experience where guests choose the products that speak to them.', '02.01')}</div>
    <div class="supporting">${await item('Live Personalization Counter', 'On-the-spot engraving and personalization turn a gift into their gift.', '02.02')}${await item('Fragrance Bar', 'A sensory encounter with curated fragrances and personalized selections.', '02.03')}</div>
  </div>
`, 'events');

await sectionCover(
  3, 'Executive', 'The Architectural Chess Set',
  '02 / Executive gifts', 'Strategy,<br><em>given form.</em>',
  'Objects for the people who move decisions forward — desk pieces and sets that carry presence into every meeting.',
  'Architectural Chess Set', 'Marble and brushed brass — a statement for the room where decisions linger.',
  { fill: true }
);

page(4, 'Executive gifts & writing', `
  ${heading('03 / Executive gifts & luxury writing', 'For the people<br><em>who move you forward.</em>')}
  <div class="composition spotlight">
    ${await item('The Boardroom Box', 'A notebook, signature pen, card holder and presentation accessories, brought together for the room where decisions happen.', '04.01', 'feature')}
    <div class="supporting">${await item('Fountain Pen and Ink Presentation', 'A fountain pen, ink and plaque in a gatefold box. Writing, made ceremonial.', '04.02')}${await item('Leather Journal Gift Set', 'A taupe leather journal, matching pen and gold tassel. Quietly considered.', '04.03')}</div>
  </div>
`);

page(5, 'Luxury desk objects', `
  ${heading('04 / Luxury gifts', 'Objects that<br><em>hold the room.</em>', 'Sculptural pieces for the desk, the lounge and the moments that deserve permanence.')}
  <div class="composition gallery"><div class="gallery-products">
    ${await item('The Architectural Chess Set', 'Oversized minimalist pieces in marble and brushed brass — a playable statement for VIP spaces.', '05.01')}
    ${await item('The Strategy Set', 'A sculptural luxury chess set in marble and refined metal finishes.', '05.02')}
    ${await item('The Executive Card Sculpture', 'Optical-clear acrylic and brushed brass — cards suspended in contemporary form.', '05.03')}
  </div><div class="editorial-note"><span class="editorial-quote">Presence<br>on the desk.</span><p>Chosen from the live luxury and executive collections on theunboxing.ae.</p></div></div>
`);

page(6, 'Tech & office essentials', `
  ${heading('05 / Tech & office essentials', 'A better way<br><em>to work.</em>', 'Useful technology. Considered desk objects. A place for every idea.')}
  <div class="composition gallery"><div class="gallery-products">
    ${await item('Wireless Charging Valet Tray', 'Leather organization meets wireless charging for a phone, watch and everyday essentials.', '06.01')}
    ${await item('The Focus Light', 'A rechargeable desk light with touch controls and adjustable brightness.', '06.02')}
    ${await item('The Meeting Companion', 'Notebook, magnetic pen, phone stand and card holder, together in one desk system.', '06.03')}
  </div><div class="editorial-note"><span class="editorial-quote">Everything<br>in its place.</span><p>Build a welcome collection around the objects your people reach for every day.</p></div></div>
`);

page(7, 'Connected workplace', `
  ${heading('06 / Tech & desk', 'Clear sound.<br><em>Quiet form.</em>')}
  <div class="composition spotlight reverse">
    ${await item('Conference Speakerphone', 'A compact executive speakerphone for clear hybrid meetings — premium sound with a desk-ready finish.', '07.01', 'feature')}
    <div class="supporting">${await item('Mini Bluetooth Speaker', 'Architectural aluminium and wireless sound — small in form, considered on the desk.', '07.02')}${await item('Desktop Aroma Object', 'A sculptural stone diffuser — scent, shaped by design, without heat or power.', '07.03')}</div>
  </div>
`);

await sectionCover(
  8, 'Drinkware', 'The Nomad',
  '07 / Drinkware', 'Good design.<br><em>On repeat.</em>',
  'Everyday vessels that keep your brand in hand — insulated forms, travel companions and morning rituals.',
  'The Nomad', 'Leather sleeve, brass detail — travel hydration with quiet presence.',
  { fill: true }
);

page(9, 'Drinkware collection', `
  ${heading('08 / Drinkware', 'Part of<br><em>the day.</em>', 'The everyday ritual is an opportunity to make your brand part of the day.')}
  <div class="composition portrait">
    ${await item('The Monolith', 'An insulated bottle with bold geometry and a matte finish. A functional object with a sculptural presence.', '09.01')}
    <div class="portrait-side">${await item('The Morning Set', 'A travel tumbler, reusable filter and selected coffee for a considered morning ritual.', '09.02')}${await item('Copper Vacuum Bottle', 'Warm metallic finish and vacuum insulation — heritage character, modern function.', '09.03')}</div>
  </div>
`);

page(10, 'Eco & wellness', `
  ${heading('09 / Eco collection & wellness', 'A thoughtful start.<br><em>A little more balance.</em>')}
  <div class="composition spotlight reverse">
    ${await item('The Eco Welcome Box', 'A recycled notebook, reusable bottle, tech pouch and plantable welcome card. An onboarding collection with a considered material story.', '10.01', 'feature')}
    <div class="supporting">${await item('Coffee-Waste Desk Set', 'Pen holder, tray and coaster from repurposed coffee grounds — waste, redesigned.', '10.02')}${await item('Branded Yoga Mat Duo', 'Rolled yoga mats in forest green and charcoal, with discreet branding.', '10.03')}</div>
  </div>
`);

page(11, 'Apparel & aprons', `
  ${heading('10 / Apparel, uniforms & aprons', 'Your people.<br><em>Your presence.</em>', 'A shared identity, expressed in the details your team wears every day.')}
  <div class="composition fashion">
    ${await item('Hospitality Collection', 'Coordinated front-of-house and service uniforms for hotels, dining and guest teams.', '11.01')}
    <div class="product"><p class="editorial-quote">Made to represent.</p>${await photo('Corporate Classic Collection')}<div class="product-copy"><div class="product-meta"><span>Apparel & uniforms</span><span>11.02</span></div><h3>Corporate Classic Collection</h3><p>Refined everyday uniforms for teams who represent the brand from the first greeting.</p><a class="product-link" href="${site}/products/apparel-uniforms">Explore collection ↗</a></div></div>
  </div>
`);

page(12, 'Staff ID & keychains', `
  ${heading('11 / Staff ID & keychains', 'Identity is<br><em>in the details.</em>')}
  <div class="composition portrait identity">
    ${await item('Premium Portrait Staff Badge', 'Gold trim, a premium lanyard and considered brand detailing for the people who make the first impression.', '12.01')}
    <div class="portrait-side">${await item('Leather Loop Keychain Set', 'Black leather loops, metal hardware and gold brand plaques.', '12.02')}${await item('Round Metal Logo Keychains', 'Brushed silver key tags with logo engraving and braided cord attachments.', '12.03')}</div>
  </div>
`);

await sectionCover(
  13, 'Awards', 'The Alliance',
  '12 / Awards & recognition', 'Give achievement<br><em>a form.</em>',
  'Recognition pieces in wood, metal, crystal and light — designed to mark partnership, progress and lasting contribution.',
  'The Alliance', 'Natural wood and black metal — stronger together.'
);

page(14, 'Awards & luxury gifts', `
  ${heading('13 / Awards & luxury gifts', 'Recognition<br><em>worth keeping.</em>')}
  <div class="composition spotlight">
    ${await item('The Orbit', 'Natural wood and polished gold in sculptural balance. A recognition piece that speaks of possibility, momentum and growth.', '14.01', 'feature')}
    <div class="supporting">${await item('The Edge-Lit Falcon', 'Engraved acrylic and concealed lighting bring an abstract falcon into focus.', '14.02')}${await item('The Architectural Bakhoor Sculpture', 'A fragrance ritual reimagined in a contemporary architectural form.', '14.03')}</div>
  </div>
`);

page(15, 'Recognition collection', `
  ${heading('14 / Awards & recognition', 'Partnership.<br><em>Progress. Legacy.</em>', 'Further pieces from the live awards collection — each one shaped around the story you want to honour.')}
  <div class="composition gallery"><div class="gallery-products">
    ${await item('The Bridge', 'Two forms united by a golden connection — collaboration given a lasting structure.', '15.01')}
    ${await item('The Radiance', 'Optical crystal and cascading gold detail — excellence that continues to shine.', '15.02')}
    ${await item('The Legacy', 'Rich natural wood in a sculptural form — dedication remembered over time.', '15.03')}
  </div><div class="editorial-note"><span class="editorial-quote">One moment.<br>Lasting form.</span><p>Explore the full awards edit on theunboxing.ae.</p></div></div>
`);

await sectionCover(
  16, 'Travel', 'The Long-Haul Box',
  '15 / Travel collection', 'Go further.<br><em>Carry your story.</em>',
  'Companions for departure, arrival and everything between — leather, kits and considered travel essentials.',
  'The Long-Haul Box', 'Pillow, blanket, bottle and essentials — every journey, elevated.',
  { fill: true }
);

page(17, 'Travel collection', `
  ${heading('16 / Travel collection', 'On the move.<br><em>Still considered.</em>', 'Considered companions for the next departure, arrival and everything between.')}
  <div class="composition portrait">
    ${await item('Voyager Weekender Duffel', 'A leather overnight bag with trolley sleeve, document pocket and organized interior. Ready for the next journey.', '17.01')}
    <div class="portrait-side">${await item('Leather Passport Wallet', 'A slim black passport and card wallet with gold corner detail and branding.', '17.02')}${await item('Leather Travel Document Organizer', 'Zippered leather organizer for passport, cards and tickets — travel papers, composed.', '17.03')}</div>
  </div>
`);

page(18, 'Packaging solutions', `
  ${heading('17 / Packaging solutions', 'Build anticipation.<br><em>Reveal something special.</em>')}
  <div class="composition spotlight packaging">
    ${await item('Kinetic Gear Reveal Box', 'Doors open. Gears move. The product is revealed. A mechanical opening sequence that makes the packaging part of the experience.', '18.01', 'feature')}
    <div class="supporting">${await item('Illuminated Museum Display Box', 'A lit showcase that turns a single object into an exhibit.', '18.02')}${await item('Magnetic Perfume Presentation Boxes', 'Magnetic closure and composed presentation — fragrance, revealed with intention.', '18.03')}</div>
  </div>
`);

/* —— Materials: Leather → Marble → Crystal (cover + 2 product pages each) —— */
async function materialCover(number, label, file, alt, kicker, title, blurb, captionTitle, caption) {
  const src = await localImg(file);
  page(number, label, `
  <div class="material-cover-photo"><img src="${src}" alt="${escape(alt)}" decoding="sync"></div>
  <div class="material-cover-content">
    <div class="material-cover-top">${logo}<span>By Materials / Selected edition</span></div>
    <div class="material-cover-center">
      <span class="kicker">${escape(kicker)}</span>
      <h2>${title}</h2>
      <p>${escape(blurb)}</p>
    </div>
    <div class="material-cover-foot">
      <p><b>${escape(captionTitle)}</b>${escape(caption)}</p>
      <span>${String(number).padStart(2, '0')} / ${String(TOTAL_PAGES).padStart(2, '0')}</span>
    </div>
  </div>
`, 'material-cover');
}

await materialCover(
  19, 'Leather', 'leather-chess.jpg', 'Leather chess set with gold and gunmetal pieces',
  '18 / Leather', 'Leather<br><em>that lasts.</em>',
  'Rich grain, precise stitching and a presence that deepens with every use — leather pieces made for the desk, the journey and the gift that stays.',
  'Leather Chess Set', 'Gold and gunmetal pieces on a leather board — texture with quiet authority.'
);

page(20, 'Leather pieces', `
  <header class="page-heading compact"><span class="kicker">19 / Leather</span><h2>Objects with<br><em>natural character.</em></h2></header>
  <div class="mat-hero-band">
    <div class="mat-hero">
      ${await matPhoto('duffel.jpg', 'Cognac leather weekender duffel', `${site}/br-materials/leather`)}
      <div class="mat-hero-caption">
        <div class="product-meta"><span>Leather</span><span>19.01</span></div>
        <h3>Voyager Weekender</h3>
        <p>Cognac leather, brass hardware and a form made for the next departure.</p>
        <a class="product-link" href="${site}/br-materials/leather">Explore leather ↗</a>
      </div>
    </div>
    <div class="mat-duo">
      <article>
        ${await matPhoto('watch-box.jpg', 'Leather watch presentation box', `${site}/br-materials/leather`)}
        <div>
          <div class="product-meta"><span>Leather</span><span>19.02</span></div>
          <h3>Watch Presentation</h3>
          <p>Pebbled leather and suede cushions for five timepieces.</p>
          <a class="product-link" href="${site}/br-materials/leather">Explore ↗</a>
        </div>
      </article>
      <article>
        ${await matPhoto('cufflinks.jpg', 'Leather cufflink presentation box', `${site}/br-materials/leather`)}
        <div>
          <div class="product-meta"><span>Leather</span><span>19.03</span></div>
          <h3>Cufflink Box</h3>
          <p>Cognac leather, suede lining and brushed metal pairs.</p>
          <a class="product-link" href="${site}/br-materials/leather">Explore ↗</a>
        </div>
      </article>
    </div>
  </div>
`, '', 'Leather');

page(21, 'Leather collection', `
  <header class="page-heading compact"><span class="kicker">20 / Leather</span><h2>Crafted for<br><em>everyday presence.</em></h2></header>
  <div class="mat-stagger">
    <article>
      ${await matPhoto('tech-organizer.jpg', 'Leather tech organizer', `${site}/br-materials/leather`)}
      <div class="mat-copy">
        <div class="product-meta"><span>Leather</span><span>20.01</span></div>
        <h3>Tech Organizer</h3>
        <p>Structured leather, precise compartments and everyday essentials — order that feels intentional.</p>
        <a class="product-link" href="${site}/br-materials/leather">Explore leather ↗</a>
      </div>
    </article>
    <article>
      ${await matPhoto('leather-02.jpg', 'Leather desk accessory', `${site}/br-materials/leather`)}
      <div class="mat-copy">
        <div class="product-meta"><span>Leather</span><span>20.02</span></div>
        <h3>Desk Companion</h3>
        <p>Grain, edge and tone — a leather piece made for the executive desk.</p>
        <a class="product-link" href="${site}/br-materials/leather">Explore leather ↗</a>
      </div>
    </article>
    <article>
      ${await matPhoto('leather-03.jpg', 'Leather travel accessory', `${site}/br-materials/leather`)}
      <div class="mat-copy">
        <div class="product-meta"><span>Leather</span><span>20.03</span></div>
        <h3>Travel Leather</h3>
        <p>Compact form, lasting finish — leather that moves with you.</p>
        <a class="product-link" href="${site}/br-materials/leather">Explore leather ↗</a>
      </div>
    </article>
  </div>
`, '', 'Leather');

await materialCover(
  22, 'Marble', 'opener-marble.jpg', 'Marble chess set with gold accents',
  '21 / Marble', 'Marble<br><em>with presence.</em>',
  'Cool stone, sculptural weight and a finish that turns a desk piece into a statement — marble for the rooms where decisions linger.',
  'Marble Chess Set', 'Black and white marble, gold accents — a different perspective.'
);

const watchesMarble = await localImg('watches-marble.jpg');
page(23, 'Marble pieces', `
  <div class="mat-immersive-photo"><img src="${watchesMarble}" alt="Executive watches on green marble" decoding="sync"></div>
  <div class="mat-immersive-content">
    <div class="running">${logo}<span>Marble</span></div>
    <div class="mat-immersive-main">
      <span class="kicker">22 / Marble</span>
      <h2>Stone given<br><em>a quiet form.</em></h2>
      <div class="product-meta"><span>Marble</span><span>22.01</span></div>
      <h3>Executive Watch Edit</h3>
      <p>Gold and silver on green marble — a quiet, ceremonial presentation for pieces that mark time.</p>
      <a class="product-link" href="${site}/br-materials/marble">Explore marble ↗</a>
    </div>
    <footer class="folio"><span>The Unboxing</span><span>Marble</span><span>23 / ${String(TOTAL_PAGES).padStart(2, '0')}</span></footer>
  </div>
`, 'mat-immersive');

page(24, 'Marble collection', `
  <header class="page-heading compact"><span class="kicker">23 / Marble</span><h2>Surfaces that<br><em>hold the room.</em></h2></header>
  <div class="mat-squares">
    <article class="mat-squares-feature">
      <div class="mat-squares-shot">${await matPhoto('marble-game.jpg', 'Marble tic-tac-toe with gold branding', `${site}/br-materials/marble`)}</div>
      <div class="mat-squares-copy">
        <div class="product-meta"><span>Marble</span><span>23.01</span></div>
        <h3>Marble Game Set</h3>
        <p>White marble, gold inlay and a sculptural board for the desk or lounge.</p>
        <a class="product-link" href="${site}/br-materials/marble">Explore marble ↗</a>
      </div>
    </article>
    <div class="mat-squares-pair">
      <article>
        <div class="mat-squares-shot">${await matPhoto('marble-02.jpg', 'Marble chess set', `${site}/br-materials/marble`)}</div>
        <div class="product-meta"><span>Marble</span><span>23.02</span></div>
        <h3>Marble Chess Set</h3>
        <p>Black and cream marble with gold trim — presence for the boardroom.</p>
        <a class="product-link" href="${site}/br-materials/marble">Explore ↗</a>
      </article>
      <article>
        <div class="mat-squares-shot">${await matPhoto('marble-03.jpg', 'Marble desk lamp', `${site}/br-materials/marble`)}</div>
        <div class="product-meta"><span>Marble</span><span>23.03</span></div>
        <h3>Marble Lamp</h3>
        <p>Veined marble and brushed gold — light with lasting weight.</p>
        <a class="product-link" href="${site}/br-materials/marble">Explore ↗</a>
      </article>
    </div>
  </div>
`, '', 'Marble');

await materialCover(
  25, 'Crystal', 'crystal-cover.jpg', 'Crystal Dubai skyline sculpture',
  '24 / Crystal', 'Crystal<br><em>in the light.</em>',
  'Optical clarity, sculptural edges and the play of light — pieces made to mark partnership, achievement and presence.',
  'Dubai Skyline', 'Burj Khalifa and the city in crystal — a landmark presence for recognition.'
);

page(26, 'Crystal pieces', `
  <div class="running">${logo}<span>Crystal</span></div>
  <div class="page-body">
    <div class="mat-crystal-layout">
      <header class="mat-crystal-head">
        <span class="kicker">25 / Crystal</span>
        <h2>Clarity given<br><em>a form.</em></h2>
      </header>
      <div class="mat-crystal-frame">
        ${await matPhoto('crystal-handshake.jpg', 'Crystal handshake award', `${site}/br-materials/crystal`)}
      </div>
      <div class="mat-crystal-foot">
        <div>
          <div class="product-meta"><span>Crystal</span><span>25.01</span></div>
          <h3>Handshake Award</h3>
          <p>A crystal handshake that marks partnership — optical clarity and a sculptural presence for recognition moments.</p>
          <a class="product-link" href="${site}/br-materials/crystal">Explore crystal ↗</a>
        </div>
        <p class="mat-crystal-aside">Light through form.<br>Precision edges.<br>Recognition that stays.</p>
      </div>
    </div>
  </div>
  <footer class="folio"><span>The Unboxing</span><span>Crystal</span><span>26 / ${String(TOTAL_PAGES).padStart(2, '0')}</span></footer>
`, 'mat-crystal');

page(27, 'Crystal collection', `
  <div class="running">${logo}<span>Crystal</span></div>
  <div class="page-body">
    <div class="mat-cg-layout">
      <header class="mat-cg-head">
        <span class="kicker">26 / Crystal</span>
        <h2>Recognition<br><em>worth keeping.</em></h2>
      </header>
      <div class="mat-cg-stack">
        <article class="mat-cg-row">
          <div class="mat-cg-shot">${await matPhoto('crystal-04.jpg', 'Crystal award sculpture', `${site}/br-materials/crystal`)}</div>
          <div class="mat-cg-copy">
            <div class="product-meta"><span>Crystal</span><span>26.01</span></div>
            <h3>Award Sculpture</h3>
            <p>Clear geometry and a polished base — designed for the moment of recognition.</p>
            <a class="product-link" href="${site}/br-materials/crystal">Explore crystal ↗</a>
          </div>
        </article>
        <article class="mat-cg-row">
          <div class="mat-cg-shot">${await matPhoto('award-01.jpg', 'Crystal recognition piece', `${site}/br-materials/crystal`)}</div>
          <div class="mat-cg-copy">
            <div class="product-meta"><span>Crystal</span><span>26.02</span></div>
            <h3>Recognition Piece</h3>
            <p>Faceted crystal with space for branding.</p>
            <a class="product-link" href="${site}/br-materials/crystal">Explore ↗</a>
          </div>
        </article>
        <article class="mat-cg-row">
          <div class="mat-cg-shot">${await matPhoto('crystal-03.jpg', 'Crystal presentation piece', `${site}/br-materials/crystal`)}</div>
          <div class="mat-cg-copy">
            <div class="product-meta"><span>Crystal</span><span>26.03</span></div>
            <h3>Presentation Crystal</h3>
            <p>Optical depth — light as part of the gift.</p>
            <a class="product-link" href="${site}/br-materials/crystal">Explore ↗</a>
          </div>
        </article>
      </div>
    </div>
  </div>
  <footer class="folio"><span>The Unboxing</span><span>Crystal</span><span>27 / ${String(TOTAL_PAGES).padStart(2, '0')}</span></footer>
`, 'mat-crystal-gallery');

const qr = await QRCode.toDataURL(`${site}/request-a-quote`, { width: 320, margin: 1, color: { dark: '#181818ff', light: '#ffffffff' } });
page(28, 'Let’s create together', `
  ${heading('Your next unboxing starts here', 'Your story.<br><em>Our next creation.</em>', 'Tell us who it’s for, what the occasion means and how you want people to feel. We’ll build the experience around it.')}
  <div class="brief"><div><span>01 / THE PEOPLE</span><h3>Who is it for?</h3><p>New team members, valued clients or the people celebrating a milestone.</p></div><div><span>02 / THE IDEA</span><h3>What stays with them?</h3><p>Your preferred pieces, the brand story and the opening experience.</p></div><div><span>03 / THE DETAILS</span><h3>Let’s make it happen.</h3><p>Share your quantity, budget, delivery location and target date.</p></div></div>
  <div class="contact-details"><div class="contact-links"><a class="email" href="mailto:hello@theunboxing.ae">hello@theunboxing.ae</a><a href="tel:+971506023071">+971 50 602 3071</a><a href="https://wa.me/971506023071">Start a conversation on WhatsApp ↗</a><a href="${site}">theunboxing.ae</a><span class="location">United Arab Emirates</span></div><a class="qr-link" href="${site}/request-a-quote"><img src="${qr}" alt="Scan to request a quote from The Unboxing"><span>Let’s start your project</span></a></div>
  <div class="closing-brand">${logo}<p class="fineprint">A curated selection from The Unboxing. Contact us to confirm pricing, specifications, customization, availability and delivery for your project. The small reference numbers identify pieces within this catalogue.</p></div>
`, 'contact', 'Begin a conversation');

if (pages.length !== TOTAL_PAGES) throw new Error(`Expected exactly ${TOTAL_PAGES} catalogue pages, got ${pages.length}.`);
const fonts = await Promise.all(['Book', 'Light', 'Medium'].map(async (weight) => (await fs.readFile(path.join(root, `public/fonts/GucciSansPro-${weight}.woff2`))).toString('base64')));
const fontCSS = fonts.map((font, i) => `@font-face{font-family:Catalogue;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:${[400, 300, 500][i]};font-display:block}`).join('\n');
const css = await fs.readFile(path.join(root, 'scripts/catalogue.css'), 'utf8');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="The Unboxing: an editorial collection of corporate gifts, branded merchandise, experiences and materials. ${TOTAL_PAGES} pages, ready to save as PDF."><title>The Unboxing — The Art of Giving</title><style>${fontCSS}\n${css}</style></head><body>
<header class="toolbar"><div><strong>The Unboxing / The Art of Giving</strong><p>${TOTAL_PAGES} pages · ${used.size} selected products & experiences · A4 portrait</p></div><div class="toolbar-controls"><a href="/catalogue" style="display:inline-flex;align-items:center;padding:11px 16px;border:1px solid #181818;background:#181818;color:#fff;font-size:12px">Open flip book</a><label for="page-picker">Jump to catalogue page</label><select id="page-picker">${pageLabels.map((label, i) => `<option value="${i + 1}">${String(i + 1).padStart(2, '0')} — ${escape(label)}</option>`).join('')}</select><button type="button" id="print-button">Save as PDF / Print</button></div></header>
<p class="print-tip" id="print-status" role="status">Prefer the book experience? Open Flip book view for two pages at a time with page-turn animation. To export: Save as PDF · A4 portrait · 100% scale · No margins · Background graphics on · Headers and footers off</p>
<main class="pages">${pages.join('\n')}</main>
<script>
function fitPages(){const width=document.documentElement.clientWidth;const space=width-(width<=600?20:32);document.documentElement.style.setProperty('--scale',Math.min(1,space/(210*96/25.4)));}
fitPages();window.addEventListener('resize',fitPages);
document.getElementById('page-picker').addEventListener('change',function(){document.getElementById('page-'+this.value).scrollIntoView({behavior:'smooth',block:'start'});});
document.getElementById('print-button').addEventListener('click',async function(){this.disabled=true;this.textContent='Preparing pages…';try{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()));window.print();}catch{document.getElementById('print-status').textContent='An image could not load. Please reopen the catalogue before exporting.';}finally{this.disabled=false;this.textContent='Save as PDF / Print';}});
</script></body></html>`;
await fs.writeFile(path.join(root, 'public/catalogue.html'), html, 'utf8');
console.log(`Created ${TOTAL_PAGES} editorial pages, ${used.size} products and experiences, ${localImageCache.size} local materials images. ${(Buffer.byteLength(html) / 1024 / 1024).toFixed(1)} MB.`);
