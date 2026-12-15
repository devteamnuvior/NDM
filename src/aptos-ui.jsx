/* ---------------------------------------------------------------- Aptos Thread Lift page data.
   Content: DermaHub's thread-lift page structure, adapted to Aptos and NewDermaMed; NDM's own facts (60 minutes, up to 2 weeks,
   up to 24 months, prices) and NUVIOR's patient-facing Aptos text. In Canada, Visage Excellence is licensed for the midface,
   so the page only talks about the midface. Qualified language throughout.
   2026-12-08 (user): filled in from the brief newdermamed-threadlift-page.html (benefits, about Aptos, the six candidate points,
   thread lift or facelift, side effects and when to call, NUVIOR Academy, Aptos vs PDO vs Silhouette, 15 questions). The brief's
   other treatment areas (jawline, neck, brow, nasolabial folds) are left out: they are outside the licence for the midface. */
/* seven Aptos cases for the midface (user, 2026-12-10: seven photos and the gallery tile), from the home page's Aptos compare
   cards in the live site's media library; the jawline and lower-face cases (10, 12) are left out (licence: midface) */
const APT_CASES = [
  { n: 1, id: '01', view: 'Front view', fx: 50, before: 'assets/before-after/aptos-thread-lift-case-1-before.webp', after: 'assets/before-after/aptos-thread-lift-case-1-after.webp' },
  { n: 2, id: '02', view: 'Front view', fx: 50, before: 'assets/before-after/aptos-thread-lift-case-3-before.webp', after: 'assets/before-after/aptos-thread-lift-case-3-after.webp' },
  { n: 3, id: '03', view: 'Front view', fx: 50, before: 'assets/before-after/aptos-thread-lift-case-5-before.webp', after: 'assets/before-after/aptos-thread-lift-case-5-after.webp' },
  { n: 4, id: '04', view: 'Front view', fx: 50, before: 'assets/before-after/aptos-thread-lift-case-6-before.webp', after: 'assets/before-after/aptos-thread-lift-case-6-after.webp' },
  { n: 5, id: '05', view: 'Front view', fx: 50, before: 'assets/before-after/aptos-thread-lift-case-7-before.webp', after: 'assets/before-after/aptos-thread-lift-case-7-after.webp' },
  { n: 6, id: '06', view: 'Front view', fx: 50, before: 'assets/before-after/aptos-thread-lift-case-8-before.webp', after: 'assets/before-after/aptos-thread-lift-case-8-after.webp' },
  { n: 7, id: '07', view: 'Front view', fx: 50, before: 'assets/before-after/aptos-thread-lift-case-11-before.webp', after: 'assets/before-after/aptos-thread-lift-case-11-after.webp' },
];
const APT = {
  crumbs: [['Procedures'], 'Aptos Thread Lift'],
  title: ['Aptos Thread Lift', 'in Toronto'],
  sub: 'A non-surgical alternative to a facelift. Bioabsorbable threads placed beneath the skin may lift and support the midface and encourage your own collagen, with a short recovery, at our two Toronto clinics.',
  hero: { d: `${NDM}/wp-content/uploads/2025/09/1-1.jpg`, m: `${NDM}/wp-content/uploads/2025/09/1.1-1.jpg`, pos: '50% 30%' },
  offer: null,
  facts: [['Treatment type', 'Minimally invasive'], ['Duration', '60 minutes'], ['Recovery', 'Up to 2 weeks'], ['May last', 'Up to 24 months']],
  glance: 'Planned at a free, in-person consultation and placed by our certified medical team.',
  /* shown as a sticky row of links, in page order */
  nav: [['what', 'What it is'], ['about', 'About Aptos'], ['areas', 'Treatment areas'], ['centre', 'Training centre'], ['how', 'How it works'], ['safety', 'Is it safe'], ['duration', 'How long it lasts'], ['candidate', 'Good candidates'], ['expect', 'What to expect'], ['results', 'Before & after'], ['care', 'Pre & post care'], ['combinations', 'Elevate your results'], ['visit', 'Visit us']],
  intro: {
    tag: 'What it is', lead: 'A lift,', strong: 'without the surgery', ring: 'SOLID · LONG-LASTING · BIOSTIMULATION · ',
    text: [
      'The Aptos Thread Lift, Excellence Visage Method, is a minimally invasive treatment designed to support skin firmness and the appearance of youthful facial contours. Instead of surgery, absorbable, biocompatible threads gently support sagging skin in the midface and are designed to encourage your own collagen response.',
      'It sits between injectables and surgery: more lift than filler alone can give, far less recovery than a facelift, and a subtle, natural-looking change rather than a dramatic one. Many people simply want to look refreshed, not different.',
    ],
    note: 'Aptos Visage Excellence threads are licensed by Health Canada for the midface.',
    mid: true,
    img: `${NDM}/wp-content/uploads/2025/09/Benefits-of-Aptos-Thread-Lift.jpg`, alt: 'A provider planning an Aptos thread lift on a patient’s midface', pos: '50% 35%',
    points: [
      ['Visible lift', 'May give a visible lifting effect on the facial contours from the day of treatment.'],
      ['Collagen support', 'Designed to encourage your natural collagen response over the following weeks.'],
      ['Natural-looking', 'Designed to support facial harmony: refreshed, not overdone.'],
      ['Minimally invasive', 'No surgery and no general anaesthetic, only local anaesthetic.'],
      ['Bioabsorbable', 'Medical-grade threads designed to dissolve gradually in the body.'],
    ],
  },
  about: {
    tag: 'About Aptos', lead: 'The non-surgical facelift,', strong: 'explained',
    sentence: 'Bioabsorbable threads gently support the midface and encourage collagen, without surgery.',
    body: [
      'At NewDermaMed we use the Excellence Visage Method, the Aptos protocol licensed by Health Canada for the midface. Small, bioabsorbable threads support the appearance of sagging skin and refine the contour of the cheeks.',
      'It is done in clinic under local anaesthetic in about 60 minutes. There are no large incisions and no general anaesthesia, and most people return to daily life within a few days.',
    ],
    diff: 'Aptos threads have multidirectional barbs that anchor beneath the skin for gentle, even support. The thread is a blend of poly-L-lactic acid and caprolactone, P(LA/CL), designed to absorb gradually while it encourages collagen in the treated area.',
    /* 2026-12-14: one photo beside each part (NUVIOR's Aptos photos, saved in assets/aptos) */
    pics: [
      { src: 'assets/aptos/nuv-face-touch.jpg', alt: 'A woman touching her cheek, with natural-looking skin', tag: 'The treatment' },
      { src: 'assets/aptos/nuv-ha-molecules.jpg', alt: 'Illustration of hyaluronic acid molecules', tag: 'The thread' },
    ],
    checks: ['Bioabsorbable thread, designed to dissolve gradually', 'Multidirectional barbs for even tissue support', 'Designed to encourage collagen in the treated area', 'Done in clinic under local anaesthetic', 'About 60 minutes in clinic', 'Most people resume daily activity within days'],
  },
  /* treatment areas (user, 2026-12-14): nuvior.com/aptos "Treatment areas", its four clinical marking photos side by side */
  areas: {
    tag: 'Treatment areas', lead: 'Where Aptos is used', strong: 'in Canada',
    text: 'Visage Excellence is licensed in Canada for one clearly defined area, the midface. Your provider plans each thread’s path on your face before treatment.',
    photos: [
      { src: 'assets/aptos/nuv-marking-1.jpg', label: 'Marking · Front', alt: 'Clinical marking of Visage Excellence treatment zones, front view' },
      { src: 'assets/aptos/nuv-marking-2.jpg', label: 'Marking · Midface', alt: 'Clinical marking of Visage Excellence treatment zones, three-quarter view' },
      { src: 'assets/aptos/nuv-marking-3.jpg', label: 'Marking · Vectors', alt: 'Clinical marking of Visage Excellence treatment zones, vector lines' },
      { src: 'assets/aptos/nuv-marking-5.jpg', label: 'Marking · Valium', alt: 'Clinical marking of Visage Excellence treatment zones, Valium view' },
    ],
  },
  steps: {
    tag: 'How it works', lead: 'Four steps,', strong: 'one visit',
    text: 'Threads are placed through small entry points with a fine cannula and gently tensioned, so their barbs anchor in the tissue and reposition it upward and back.',
    items: [
      ['Planning', 'Vectors are drawn on the face to map where each thread enters, travels and anchors.'],
      ['Anaesthesia', 'Local anaesthetic at the entry points and along each thread path.'],
      ['Placement', 'Threads are inserted with a fine cannula and gently tensioned, matching both sides.'],
      ['Settling', 'Initial tightness settles within about two weeks, while collagen builds over the following months.'],
    ],
    /* the steps on the left, a photo on the right (user, 2026-12-10); the photo comes later: until src is set a frame holds its place */
    photo: { src: 'assets/aptos/training-1.webp', alt: 'An Aptos trainer assessing a patient during a NUVIOR training session at NewDermaMed', pos: '40% 40%' },
  },
  fit: {
    tag: 'Good candidates', lead: 'Am I a good', strong: 'candidate?',
    text: 'The six things we look for. For general guidance only: your certified provider makes a full assessment at your free consultation, and tells you honestly when another approach may suit you better.',
    yes: ['Between 30 and 60 years of age', 'Thin to medium skin thickness with mild to moderate laxity', 'Looking to refresh, not transform, and keep your own look', 'In generally good health, with realistic expectations', 'Not pregnant or breastfeeding', 'No active skin infection in the treatment area'],
    no: ['Advanced laxity, where surgery may suit you better', 'Heavily sun-damaged skin in the area', 'Blood-thinning medication or a clotting disorder', 'Recent facial surgery'],
    img: 'https://nuvior.com/wp-content/themes/nuvior/assets/img/face-glow.jpg', alt: 'A woman touching her cheek, her skin smooth and natural-looking', pos: '50% 30%',
  },
  /* Compare holds the thread table only (user, 2026-12-10); its words are in threads */
  versus: { lead: 'Aptos vs other', strong: 'thread technologies' },
  results: {
    lead: 'Real patients,', strong: 'real starting points',
    text: 'Aptos thread lift cases for the midface. Drag any photo to compare; changes may continue to develop over several weeks.',
    max: 7,
    moreZoom: 1.3, /* the More cases tile shows the photos from the nose down, eyes out of view (user, 2026-12-10) */
    cases: APT_CASES.map((c) => ({ ...c, treat: 'Aptos thread lift' })),
    more: BA_ALL,
  },
  expect: {
    lead: 'From consultation', strong: 'to settled result',
    items: [
      ['Consultation', 'A frank first conversation', 'Facial assessment, vector planning, photographs and an honest talk about what a thread lift can and cannot do.'],
      ['Treatment day', 'About an hour in clinic', 'Local anaesthetic and placement, usually 45 to 60 minutes. A change is often visible before you leave.'],
      ['Weeks 1 to 2', 'Settling in', 'Swelling, bruising, tightness and small puckers may appear and usually settle as the tissue adapts.'],
      ['Months 1 to 6', 'The lift softens into place', 'Collagen builds along each thread. Individual results may vary.'],
    ],
  },
  safety: {
    tag: 'Is it safe', lead: 'Safe, careful,', strong: 'and clear about risks',
    photo: { src: 'assets/aptos/nuv-face-glow.jpg', alt: 'A woman with natural-looking, glowing skin' },
    /* 2026-12-14: the card takes nuvior.com/aptos's "Licensed in Canada" look (red maple leaf, a large faint leaf, thread lines) */
    licence: { label: 'Licensed in Canada', line: 'Health Canada Medical Device Licence #112604', sub: 'The complete Aptos Excellence line' },
    product: { sphere: 'assets/aptos/nuv-namica-sphere.png', img: 'assets/aptos/nuv-prod-visage-ha.png', alt: 'Aptos Visage Excellence Method HA box', tag: 'Health Canada licensed', name: 'Visage Excellence Method HA', note: 'Bioabsorbable P(LA/CL) threads with hyaluronic acid released in stages (NAMICA technology).' },
    text: [
      'Aptos threads are bioabsorbable and licensed by Health Canada. Every Aptos thread lift at NewDermaMed is performed by a certified medical professional trained through NUVIOR Academy, under local anaesthetic, in clinic.',
      'Common effects are swelling, bruising, tightness and small puckers along the thread path for one to two weeks. Less common issues, such as a visible or palpable thread, asymmetry or infection, are discussed openly at your consultation, along with how each is managed.',
    ],
    safeguards: ['Health Canada licensed, bioabsorbable threads', 'Placed by certified medical professionals under local anaesthetic', 'Vectors planned around your facial anatomy', 'Sterile technique and clear aftercare instructions', 'Not offered during pregnancy, with active infection or advanced laxity'],
  },
  duration: {
    lead: 'A lifting result', strong: 'that may last up to 24 months',
    text: 'Results may last 18 to 24 months, depending on age, lifestyle and skin. The threads absorb gradually while the collagen they support helps hold the new position; in HA threads, hyaluronic acid is released in stages for up to six months. A maintenance session may be suggested every 12 to 24 months.',
    logo: 'assets/aptos/aptos-logo-white.svg', logoAlt: 'APTOS',
    stat: 'Up to 24', unit: 'months', label: 'How long a lifting result may last', note: 'Varies with skin, age and lifestyle. Individual results may vary.',
    /* 2026-12-14: a full-width band that opens to both sides on scroll (after nuvior.com/aptos's NAMICA Technology band) */
    bleed: true, sphere: 'assets/aptos/nuv-namica-sphere.png',
    facts: [['18 to 24', 'months a lifting result may last'], ['Up to 6', 'months of staged HA release, in HA threads'], ['12 to 24', 'months between maintenance sessions, if suggested']],
  },
  sessions: {
    stat: '1', unit: 'session',
    text: 'One session produces the lift for most plans. Some people later choose a smaller session to add threads or refresh the result, and combining threads with a biostimulator can extend it.',
    chips: ['Refresh later if you wish', 'Can be combined'],
  },
  care: {
    /* 2026-12-14: one style for both cards, each with a photo (after nuvior.com/aptos's "Two journeys" cards) */
    photos: [{ src: 'assets/home/visia-consult.jpg', pos: '70% 40%' }, { src: 'assets/home/mirror-check.jpg', pos: '50% 35%' }],
    lead: 'Protecting the threads', strong: 'while they settle', text: 'Simple steps before and after your visit help the threads anchor and protect your result. Your team gives you a full, personal aftercare plan.',
    before: ['Avoid alcohol and, unless prescribed, blood-thinning supplements for a week', 'Plan two weeks of lighter social commitments', 'Tell us about cold sores or recent dental work'],
    after: ['Use cold packs as advised for the first days', 'Sleep face-up with your head raised for 3 to 5 nights', 'No makeup and no face washing for 48 hours', 'Avoid wide mouth opening, hard foods and facial massage for about two weeks', 'No strenuous exercise, saunas or dental work for about two weeks, and attend your review visits'],
  },
  effects: {
    tag: 'Side effects', lead: 'What is normal,', strong: 'and when to call us',
    text: 'A thread lift is a well-established treatment, but it is still a medical procedure. This is what our team wants every patient to know before booking.',
    cards: [
      ['Common, temporary effects', ['Mild swelling where the threads were placed', 'Tenderness or a feeling of pressure', 'Slight bruising in some people', 'A feeling of tightness in the treated area', 'Slight asymmetry in the first few days'], 'These usually settle within a few days to two weeks. Your provider goes through what is normal at your consultation.'],
      ['When to contact us', ['Redness or warmth that keeps increasing', 'Pain that persists or worsens after the first week', 'Any sign of infection, such as fever or discharge', 'A thread you can see, or a change in skin contour', 'Anything that does not feel right to you'], 'Call the clinic that treated you. You have direct access to our team during your recovery; we would rather hear from you than not.'],
    ],
  },
  prices: {
    lead: 'Aptos Thread Lift', strong: 'price and plan',
    intro: 'The price for the midface, the area Visage Excellence is licensed for in Canada. The number of threads, any combined treatment and your skin shape your plan; your final price is confirmed in writing at your free consultation.',
    title: 'Aptos Thread Lift', name: 'Aptos Excellence Visage Method EV', cat: 'Aptos Thread Method',
    blurb: 'Bioabsorbable P(LA/CL) threads, placed without surgery. A lifting result may last up to 24 months.',
    rows: priceRows('aptos-thread-method', 'Aptos').filter((o) => /^mid face$/i.test(o[0])), /* round 29: from the price list */
  },
  pair: {
    tag: 'Elevate your results', lead: 'Elevate your', strong: 'Aptos results',
    text: 'Your provider may suggest pairing your thread lift with other treatments. Some can be done at the same visit, if suitable; others are usually planned a few weeks later, once the area has settled.',
    groups: [['At the same visit, if suitable', ['Neuromodulators', 'Hyaluronic acid dermal fillers', 'Skin boosters']], ['A few weeks later', ['Sculptra®', 'Radiesse®', 'Microneedling', 'Medical-grade facials and peels']]],
    links: [
      ['Dermal fillers', slug('Dermal Fillers'), 'Injectables', 'assets/home/menu/dermal-fillers.jpg', 'Hyaluronic acid gel for volume and contour.'],
      ['Sculptra®', slug('Sculptra®'), 'Bio-stimulator', 'assets/home/menu/sculptra.jpg', 'A collagen stimulator, planned over a few visits.'],
      ['Skin boosters', slug('Mesotherapy & Skin Boosters'), 'Injectables', 'assets/home/menu/skin-boosters.jpg', 'Fine injections that may improve skin hydration.'],
    ],
  },
  why: {
    img: 'assets/home/team-award.jpg', alt: 'The NewDermaMed team celebrating their Top Choice Award at the clinic', pos: '50% 35%',
    lead: 'An Aptos clinic', strong: 'and training centre',
    items: [['16+', 'Years', 'Caring for patients in Toronto'], ['8', 'Awards', 'Top Choice Award, 2019 to 2026'], ['Aptos', 'Training centre', 'Medical professionals learn Aptos techniques at our clinic'], ['Free', 'Consultation', 'Every plan starts with an in-person assessment']],
  },
  academy: {
    tag: 'Certified', lead: 'Trained through', strong: 'NUVIOR Academy',
    text: 'Every Aptos thread lift at NewDermaMed is performed by a certified medical professional who has completed hands-on training through NUVIOR Academy, the Canadian Aptos training program. Three structured certification levels, advanced protocols and ongoing clinical support come from NUVIOR, the exclusive Canadian distributor of Aptos.',
    stats: [['3', 'Certification levels'], ['90+', 'Trained across Canada'], ['30 yr', 'Aptos heritage']],
    link: ['Aptos providers across Canada', 'https://nuvior.com/aptos'],
    foot: 'Excellence Visage Method, licensed by Health Canada',
  },
  /* training centre (user, 2026-12-10; 2026-12-14: shorter words, no number boxes, a horizontal collage) */
  centre: {
    tag: 'Training centre', lead: "Canada's first", strong: 'Aptos training centre',
    text: [
      "Medical professionals from across Canada train hands-on in the Aptos Excellence Visage Method at our clinic, through NUVIOR Academy's three certification levels.",
      'Your treatment follows the same standard: every Aptos thread lift here is performed by a certified medical professional.',
    ],
    link: ['About NUVIOR Academy', 'https://nuvior.com/aptos'],
    foot: 'Excellence Visage Method, licensed by Health Canada',
    /* the collage (user, 2026-12-14, after a photo-archive layout): tiles of different sizes in a wide arrangement. On wide screens
       each tile sits at pos = [column, columns wide, row, rows tall] of a 12 by 8 grid; on phones they fall into two columns.
       2026-12-14: the four training photos (assets/aptos/training-*.webp) with the training day in the middle and a few clinic photos */
    photos: [
      { src: 'assets/aptos/training-1.webp', alt: 'A trainer assessing a patient while trainees watch', pos: [1, 2, 1, 6], fit: '40% 40%' },
      { src: 'assets/clinic/clinic-1.jpg', alt: 'The NewDermaMed reception', pos: [3, 2, 2, 3], fit: '50% 50%' },
      { src: 'assets/aptos/training-3.webp', alt: 'Trainees at a presentation on Aptos threads', pos: [3, 2, 5, 4], fit: '50% 45%' },
      { src: 'assets/home/aptos-training.webp', alt: 'Medical professionals at an Aptos training day at NewDermaMed', pos: [5, 4, 2, 5], fit: '50% 45%', main: true },
      { src: 'assets/clinic/clinic-5.jpg', alt: 'The NewDermaMed clinic', pos: [5, 3, 7, 2], fit: '50% 50%' },
      { src: 'assets/aptos/training-2.webp', alt: 'Trainees in Aptos caps during a training session', pos: [9, 2, 1, 5], fit: '50% 35%' },
      { src: 'assets/clinic/clinic-4.jpg', alt: 'The NewDermaMed waiting area', pos: [9, 2, 6, 3], fit: '45% 50%', wide: true },
      { src: 'assets/aptos/training-4.webp', alt: 'A trainer presenting during an Aptos training session', pos: [11, 2, 2, 6], fit: '45% 40%' },
    ],
  },
  /* thread comparison (user, 2026-12-10): the user's table "Aptos vs other thread technologies", its words with commas for its
     dashes; drawn in the page's own colours and type, laid out like the user's table (dark header row, Aptos column in brand blue) */
  threads: {
    text: 'Understanding the differences between thread technologies may help you have a more informed conversation with your certified provider.',
    head: 'Feature',
    cols: ['Aptos threads', 'PDO (Polydioxanone) threads', 'PLA (Polylactic Acid) Cone Threads'],
    rows: [
      ['Material', 'Poly(L-lactic acid-co-ε-caprolactone), P(LA/CL)', 'Polydioxanone (PDO)', 'Polylactic Acid (PLA)'],
      ['Thread design', 'Multidirectional barbs (unique configuration)', 'Various (smooth, barbed, twisted)', 'Bidirectional cones'],
      ['Bioabsorbable', 'Yes', 'Yes', 'Yes'],
      ['Approx. duration', 'Up to 24 months', '6 to 8 months', 'Up to 18 months'],
      ['Generations of refinement', '4 generations since 1987', 'Varies', 'Varies'],
      ['Licensed Canadian indication', 'Midface & cheeks (mid-face suspension)', 'Varies by product licence', 'Varies by product licence'],
      ['Canadian distribution', 'NUVIOR (exclusive)', 'Multiple distributors', 'Multiple distributors'],
      ['Certified training in Canada', 'Yes, NUVIOR Academy', 'Varies by supplier', 'Varies by supplier'],
    ],
    note: 'Duration estimates are approximate and based on manufacturer information. Individual results vary. This table is for informational purposes only and does not constitute a clinical recommendation.',
  },
  faqs: [
    ['What is an Aptos Thread Lift?', 'A minimally invasive treatment with bioabsorbable, biocompatible threads, placed beneath the skin by a certified medical professional. The threads are designed to support soft tissue, which may improve the appearance of sagging in the midface. We use the Excellence Visage Method, licensed by Health Canada.'],
    ['How does the Aptos thread lift work?', 'The threads are placed beneath the skin with a fine cannula. Their multidirectional barbs are designed to support the surrounding tissue while encouraging your own collagen response, and the threads absorb gradually over time.'],
    ['Which area can be treated?', 'In Canada, Aptos Visage Excellence threads are licensed for the midface, so at NewDermaMed we treat the midface and cheeks. Your provider confirms at your free consultation whether it suits you.'],
    ['Is the procedure painful?', 'Most people report little discomfort. Local anaesthetic is applied to the area before any thread is placed. Mild tenderness afterwards is normal and usually settles within a few days.'],
    ['What is the difference between Aptos and PDO threads?', 'Aptos threads are a blend of poly-L-lactic acid and caprolactone with multidirectional barbs, designed for a longer absorption time and a supported collagen response. PDO (polydioxanone) threads are a different material that usually absorbs sooner. The comparison on this page sets out the differences.'],
    ['Can I still have a surgical facelift later?', 'Yes. Aptos threads are bioabsorbable and break down gradually, so a thread lift does not rule out surgery later. Talk about your long-term plans with your provider.'],
    ['What is the recovery time?', 'Most people return to daily activities within a few days. Mild swelling or bruising usually settles within one to two weeks, and strenuous activity is best avoided for about two weeks.'],
    ['How long does a thread lift last?', 'Results may last 18 to 24 months, depending on age, lifestyle and skin. Individual results may vary. A maintenance session may be suggested every 12 to 24 months.'],
    ['What aftercare is required?', 'Cold packs as advised, sleeping face-up with your head raised for 3 to 5 nights, no makeup or face washing for 48 hours, and no strenuous exercise or facial massage for about two weeks. Your team gives you a full, personal aftercare plan.'],
    ['What side effects should I expect?', 'Most people have mild, temporary effects such as swelling, tenderness, slight bruising or tightness, which usually settle within a few days to two weeks. Rarer complications are reviewed in detail at your consultation.'],
    ['When can I exercise after a thread lift?', 'Light activity can usually resume after a few days. Strenuous exercise and anything that works the face hard are best avoided for about two weeks; your provider gives you guidance for your plan.'],
    ['How much does it cost?', 'Aptos for the mid face is $2500. The number of threads and any combined treatment shape your plan, and your final price is confirmed in writing at your free consultation.'],
    ['Is a thread lift safe?', 'Aptos threads are licensed by Health Canada and placed by certified medical professionals, trained through NUVIOR Academy, under local anaesthetic. Your provider reviews possible side effects and how they are managed before treatment.'],
    ['Where are the NewDermaMed clinics?', 'We have two clinics in Toronto: Uptown, near Sheppard-Yonge Station (416-224-8800), and Downtown, near College Station (416-671-9766). Both offer free consultations.'],
    ['Can Aptos be combined with other treatments?', 'Yes. A thread lift can be combined with injectables, neuromodulators or advanced skincare. Your provider discusses which combinations may suit you, and when, at your consultation.'],
  ],
};

/* ---------------------------------------------------------------- Aptos-only sections (2026-12-08, from the brief) */
/* training centre (user, 2026-12-10; 2026-12-14: no number boxes, shorter words, and a horizontal photo collage after a
   photo-archive layout: tiles of different sizes placed on a 12 by 8 grid on wide screens, two columns on phones) */
const CENTRE_CSS = `
.ct-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.ct-tile{aspect-ratio:4/5}
.ct-tile.is-main{grid-column:1/-1;aspect-ratio:4/3;order:-1} /* phones: the training photo first, the rest two by two */
@media (min-width:1024px){
  .ct-grid{grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:repeat(8,clamp(34px,3.6vw,52px));gap:clamp(8px,.9vw,14px)}
  .ct-tile,.ct-tile.is-main{aspect-ratio:auto;grid-column:var(--c)/span var(--cs);grid-row:var(--r)/span var(--rs)}
}
.ct-tile img{transition:transform 1.2s cubic-bezier(.2,.7,.2,1)}
.ct-tile:hover img{transform:scale(1.05)}
@media (prefers-reduced-motion:reduce){.ct-tile img{transition:none}}
`;
function TxCentre({ p }) {
  const ref = useRef(null);
  useReveal(ref);
  const t = p.centre;
  const n = txNum(p, 'centre');
  return (
    <section ref={ref} id="centre" aria-labelledby="centre-title" className="relative z-10 scroll-mt-[170px] bg-ndm-paper px-[var(--gx)] py-[clamp(64px,7vw,104px)]">
      <style>{CENTRE_CSS}</style>
      <div className={`${TX_WRAP} grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-14`}>
        <div>
          <Eyebrow className="rv">{n && <span className="tabular-nums text-ndm-deep">{n}</span>}{t.tag}</Eyebrow>
          <TwoTone id="centre-title" className="rv mt-5" size="text-[clamp(32px,3.4vw,50px)]" lead={twoLine(t.lead)} strong={t.strong} style={{ transitionDelay: '.06s' }} />
        </div>
        <div>
          {t.text.map((x, i) => <p key={i} className="rv max-w-[56ch] font-inter text-[16px] leading-[1.7] text-ndm-ink/80 [&+p]:mt-3" style={{ transitionDelay: '.1s' }}>{x}</p>)}
          <p className="rv mt-5 flex flex-wrap items-center gap-x-5 gap-y-3" style={{ transitionDelay: '.12s' }}>
            <a href={t.link[1]} target="_blank" rel="noopener" className="btn btn-line h-11 px-5 text-[14px]">{t.link[0]}<span className="sr-only"> (opens nuvior.com in a new tab)</span></a>
            <span className="font-inter text-[13px] text-ndm-muted">{t.foot}</span>
          </p>
        </div>
      </div>
      <ul role="list" aria-label="Aptos training at NewDermaMed" className={`${TX_WRAP} ct-grid mt-[clamp(32px,4vw,56px)]`}>
        {t.photos.map((ph, i) => (
          <li key={ph.src} className={`rv ct-tile relative overflow-hidden rounded-[18px] bg-ndm-mist ring-1 ring-ndm-ink/[.06] ${ph.main ? 'is-main' : ''} ${ph.wide ? 'max-lg:hidden' : ''}`}
            style={{ '--c': ph.pos[0], '--cs': ph.pos[1], '--r': ph.pos[2], '--rs': ph.pos[3], transitionDelay: `${0.05 * i}s` }}>
            <img src={ph.src} alt={ph.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: ph.fit }} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* about Aptos: the one-line answer and the plain explanation on a white card, what makes Aptos different on the Aptos purple card */
function TxAbout({ p }) {
  const ref = useRef(null);
  useReveal(ref);
  const t = p.about;
  const pic = (ph, k) => (
    <figure className="rv relative m-0 min-h-[300px] overflow-hidden rounded-[24px] bg-ndm-mist ring-1 ring-ndm-ink/[.06] sm:min-h-[380px] lg:min-h-0" style={{ transitionDelay: '.04s' }}>
      <img src={ph.src} alt={ph.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <figcaption className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 font-inter text-[12px] font-semibold text-ndm-ink backdrop-blur-[6px]"><span className="tabular-nums text-ndm-deep">0{k}</span>{ph.tag}</figcaption>
    </figure>
  );
  return (
    <section ref={ref} id="about" aria-labelledby="about-title" className="relative z-10 scroll-mt-[170px] bg-ndm-paper px-[var(--gx)] py-[clamp(64px,7vw,104px)]">
      <TxHead p={p} id="about" tag={t.tag} hid="about-title" lead={t.lead} strong={t.strong} />
      {/* 2026-12-14: the two parts each sit beside a photo, the photos on opposite sides */}
      <div className={`${TX_WRAP} mt-[clamp(32px,4vw,52px)] grid gap-3 lg:gap-4`}>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:gap-4">
          {pic(t.pics[0], 1)}
          <div className="rv rounded-[24px] bg-white p-6 ring-1 ring-ndm-ink/[.06] shadow-[0_24px_50px_-42px_rgba(27,36,43,.4)] md:p-8" style={{ transitionDelay: '.08s' }}>
            <p className="font-inter text-[12.5px] font-semibold uppercase tracking-[.14em] text-ndm-deep">In a sentence</p>
            <p className="mt-3 font-aeonik text-[clamp(22px,2vw,28px)] leading-[1.25] tracking-[-0.01em] text-ndm-ink">{t.sentence}</p>
            <div className="mt-6 border-t border-ndm-ink/[.07] pt-6">
              {t.body.map((x, i) => <p key={i} className="font-inter text-[16px] leading-[1.7] text-ndm-ink/85 [&+p]:mt-4">{x}</p>)}
            </div>
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)] lg:gap-4">
          <div className="rv tx-lasts relative order-2 overflow-hidden rounded-[24px] p-6 text-white md:p-8 lg:order-1" style={{ transitionDelay: '.08s' }}>
            <img src="assets/aptos/aptos-logo-white.svg" alt="APTOS" width="106" height="23" className="h-[18px] w-auto opacity-95 md:h-[22px]" />
            <h3 className="mt-6 font-aeonik text-[clamp(24px,2.2vw,30px)] font-normal leading-[1.15] tracking-[-0.02em]">What makes Aptos different</h3>
            <p className="mt-3 font-inter text-[15.5px] leading-[1.65] text-white/85">{t.diff}</p>
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2" role="list">
              {t.checks.map((x) => (
                <li key={x} className="flex items-start gap-2.5 font-inter text-[14.5px] leading-[1.5] text-white/90">
                  <span aria-hidden="true" className="mt-[2px] grid size-[18px] shrink-0 place-items-center rounded-full bg-[#C9C2F4] text-[#352862]"><IconTick size={10} /></span>{x}
                </li>
              ))}
            </ul>
          </div>
          <div className="order-1 grid lg:order-2">{pic(t.pics[1], 2)}</div>
        </div>
      </div>
    </section>
  );
}

/* treatment areas (user, 2026-12-14): nuvior.com/aptos "Treatment areas", the four clinical marking photos side by side as tall
   cards with their label on a soft shade at the bottom; phones: two by two */
function TxAreas({ p }) {
  const ref = useRef(null);
  useReveal(ref);
  const t = p.areas;
  return (
    <section ref={ref} id="areas" aria-labelledby="areas-title" className="relative z-10 scroll-mt-[170px] bg-ndm-paper px-[var(--gx)] py-[clamp(56px,6vw,96px)]">
      <TxHead p={p} id="areas" tag={t.tag} hid="areas-title" lead={t.lead} strong={t.strong} text={t.text} />
      <ul role="list" className={`${TX_WRAP} mt-[clamp(28px,3.6vw,48px)] grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4`}>
        {t.photos.map((ph, i) => (
          <li key={ph.src} className="rv" style={{ transitionDelay: `${0.06 * i}s` }}>
            <figure className="relative m-0 aspect-[3/4] overflow-hidden rounded-[18px] bg-[#E9EBEE] ring-1 ring-ndm-ink/[.06]">
              <img src={ph.src} alt={ph.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-[#0B1B29]/55 to-transparent" />
              <figcaption className="absolute bottom-3 left-3.5 font-inter text-[11px] font-semibold uppercase tracking-[.16em] text-white">{ph.label}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* Compare (user, 2026-12-10): Aptos against PDO and PLA cone threads only; the facelift comparison and the tabs are gone */
function TxVersus({ p }) {
  const ref = useRef(null);
  useReveal(ref);
  const t = p.versus;
  return (
    <section ref={ref} id="versus" aria-labelledby="versus-title" className="relative z-10 bg-ndm-paper px-[var(--gx)] pb-[clamp(64px,7vw,104px)] pt-[clamp(24px,3vw,40px)]">
      <TxHead p={p} id="versus" tag="Compare" hid="versus-title" lead={t.lead} strong={t.strong} text={p.threads.text} />
      <div className={`${TX_WRAP} rv mt-[clamp(28px,3.4vw,44px)]`}>
        <TxThreadsTable p={p} bare />
      </div>
    </section>
  );
}

/* side effects: what is normal and when to call, two numbered cards */
function TxEffects({ p }) {
  const ref = useRef(null);
  useReveal(ref);
  const t = p.effects;
  return (
    <section ref={ref} id="effects" aria-labelledby="effects-title" className="relative z-10 scroll-mt-[170px] bg-ndm-paper px-[var(--gx)] py-[clamp(64px,7vw,104px)]">
      <TxHead p={p} id="effects" tag={t.tag} hid="effects-title" lead={t.lead} strong={t.strong} text={t.text} />
      <div className={`${TX_WRAP} mt-[clamp(32px,4vw,52px)] grid gap-3 md:grid-cols-2 md:gap-4`}>
        {t.cards.map(([h, items, note], i) => (
          <div key={h} className={`rv flex flex-col rounded-[24px] p-6 md:p-8 ${i ? 'bg-[#FFF6EA] ring-1 ring-[#FFA617]/25' : 'bg-white ring-1 ring-ndm-ink/[.06] shadow-[0_24px_50px_-42px_rgba(27,36,43,.4)]'}`} style={{ transitionDelay: `${0.06 * i}s` }}>
            <p className="flex items-center gap-3">
              <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-full font-inter text-[13px] font-semibold tabular-nums ${i ? 'bg-[#FFA617] text-white' : 'bg-ndm-deep text-white'}`}>{String(i + 1).padStart(2, '0')}</span>
              <span className="font-aeonik text-[23px] leading-[1.15] tracking-[-0.01em] text-ndm-ink">{h}</span>
            </p>
            <ul className="mt-5 grid flex-1 content-start gap-3" role="list">
              {items.map((x) => (
                <li key={x} className="flex items-start gap-3 font-inter text-[15.5px] leading-[1.55] text-ndm-ink/90">
                  <span aria-hidden="true" className={`mt-[2px] grid size-6 shrink-0 place-items-center rounded-full ${i ? 'bg-[#FFE7C2] text-[#8A5A12]' : 'bg-ndm-blue/10 text-ndm-deep'}`}>{i ? <IconInfoSm size={13} /> : <IconTick size={11} />}</span>{x}
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-ndm-ink/[.08] pt-5 font-inter text-[14px] leading-[1.6] text-ndm-muted">{note}</p>
          </div>
        ))}
      </div>
      <div className={`${TX_WRAP} mt-6 flex flex-wrap justify-center gap-2.5`}>
        {CALLS.map(([n, num]) => (
          <a key={n} href={tel(num)} aria-label={`Call the ${n} clinic at ${num}`} className="btn btn-buy h-11 gap-2 px-5 text-[14px]"><IconPhone className="shrink-0" />{n} {num}</a>
        ))}
      </div>
    </section>
  );
}

/* NUVIOR Academy: the Aptos purple band, the training statement and three numbers */
function TxAcademy({ p }) {
  const ref = useRef(null);
  useReveal(ref);
  const t = p.academy;
  return (
    <section ref={ref} id="academy" aria-labelledby="academy-title" className="relative z-10 bg-ndm-paper px-[var(--gx)] py-[clamp(48px,5vw,80px)]">
      <div className={TX_WRAP}>
        <article className="rv tx-lasts relative grid gap-8 overflow-hidden rounded-[26px] p-6 text-white md:p-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,.75fr)] lg:items-center lg:gap-14">
          <img src={NAMICA_SPHERE} alt="" aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-10 hidden w-[170px] opacity-70 lg:block" />
          <div className="relative">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-inter text-[13px] font-medium"><IconTick size={11} className="text-[#C9C2F4]" />{t.tag}</p>
            <h2 id="academy-title" className="mt-5 font-aeonik text-[clamp(30px,3vw,44px)] font-normal leading-[1.08] tracking-[-0.03em]">{t.lead}<br /><span className="tt-strong text-[#C9C2F4]">{t.strong}</span></h2>
            <p className="mt-4 max-w-[60ch] font-inter text-[16px] leading-[1.65] text-white/85">{t.text}</p>
            <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a href={t.link[1]} target="_blank" rel="noopener" className="btn btn-glass h-11 px-5 text-[14px]">{t.link[0]}<span className="sr-only"> (opens nuvior.com in a new tab)</span></a>
              <span className="font-inter text-[13px] text-white/65">{t.foot}</span>
            </p>
          </div>
          {/* rows on phones and desktop, three columns on tablets */}
          <dl className="relative grid gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-1">
            {t.stats.map(([v, k]) => (
              <div key={k} className="flex items-baseline gap-4 rounded-[18px] border border-white/15 bg-white/[.07] px-5 py-4 sm:block sm:p-4 lg:flex lg:px-6">
                <dd className="m-0 w-[92px] shrink-0 whitespace-nowrap font-aeonik text-[clamp(28px,3vw,42px)] leading-none tracking-[-0.03em] text-white sm:w-auto lg:w-[118px]">{v}</dd>
                <dt className="font-inter text-[14px] leading-[1.35] text-white/75 sm:mt-2 sm:text-[12.5px] lg:mt-0 lg:text-[14px]">{k}</dt>
              </div>
            ))}
          </dl>
        </article>
      </div>
    </section>
  );
}

/* Aptos or other threads (PDO, PLA cones), the Compare section's table; on phones the table scrolls sideways inside its own card */
function TxThreadsTable({ p, bare }) {
  const t = p.threads;
  /* the feature column stays in place while the table swipes on phones */
  const stick = 'sticky left-0 z-[1] md:static';
  return (
    <>
      {!bare && <p className="mx-auto max-w-[62ch] text-center font-inter text-[15.5px] leading-[1.65] text-ndm-muted">{t.text}</p>}
      <div className={bare ? '' : 'mt-6'}>
        <p aria-hidden="true" className="mb-3 flex items-center justify-end gap-1.5 font-inter text-[13px] text-ndm-muted lg:hidden">Swipe to compare all three<IconArrow /></p>
        <div className="overflow-hidden rounded-[20px] bg-white ring-1 ring-ndm-ink/[.08] shadow-[0_24px_50px_-42px_rgba(27,36,43,.4)]">
          <div className="no-scrollbar overflow-x-auto" role="region" aria-label="Thread technologies compared" tabIndex={0} style={{ cursor: 'auto' }}>
            <table className="w-full min-w-[780px] border-collapse text-left md:min-w-[860px]">
              <caption className="sr-only">Aptos threads compared with PDO and PLA cone threads</caption>
              <thead>
                <tr className="bg-ndm-night text-white">
                  <th scope="col" className={`${stick} w-[128px] min-w-[128px] bg-ndm-night px-4 py-4 font-inter text-[13.5px] md:w-[21%] md:text-[14px] font-semibold md:px-6 md:py-5`}>{t.head}</th>
                  {t.cols.map((c, i) => (
                    <th key={c} scope="col" className={`px-4 py-4 font-inter text-[14px] font-semibold leading-[1.35] md:px-6 md:py-5 ${i ? 'w-[26%] md:w-[24%]' : 'w-[34%] bg-ndm-deep md:w-[31%]'}`}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.rows.map(([k, ...v], r) => (
                  <tr key={k} className={r ? 'border-t border-ndm-ink/[.07]' : ''}>
                    <th scope="row" className={`${stick} bg-white px-4 py-4 font-inter text-[13px] font-semibold md:text-[14px] leading-[1.4] text-ndm-ink md:px-6 md:py-[18px]`}>{k}</th>
                    {v.map((x, i) => <td key={i} className={`px-4 py-4 font-inter text-[14.5px] leading-[1.45] md:px-6 md:py-[18px] ${i ? 'text-ndm-muted' : 'bg-[#EAF5FC] font-semibold text-ndm-ink'}`}>{x}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-5 font-inter text-[13px] italic leading-[1.55] text-ndm-muted">{t.note}</p>
      </div>
    </>
  );
}
