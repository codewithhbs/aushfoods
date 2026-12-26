import photos from './photos.json' with { type: 'json' };
import { pillars } from './catalog.js';

const protocol = [
  { title: 'Audited manufacturing partners', text: 'We source exclusively from vetted Indian processing units holding active FSSAI, ISO 22000, HACCP, WHO-GMP, and US FDA facility registrations.' },
  { title: 'Mandatory batch COA & lab testing', text: 'Every shipment includes a comprehensive Certificate of Analysis verifying physical specs (mesh size, moisture, bulk density), active markers (HPLC/GC-MS), microbial safety (E. coli & Salmonella absent), and heavy-metal/pesticide compliance.' },
  { title: 'Third-party NABL verification', text: 'Upon buyer request, pre-shipment samples are independently tested at accredited international labs (SGS, Eurofins, Intertek) prior to container stuffing.' },
  { title: 'Export-grade packaging & traceability', text: 'Packed in food-grade HDPE drums, multi-wall kraft bags with aluminum/PE liners, or nitrogen-flushed pouches with full batch traceability and export documentation (Phytosanitary, Certificate of Origin, MSDS, Halal/Kosher).' },
];

const page = (key, title, seoTitle, description, content) => ({
  key, title, seo: { title: seoTitle, description }, content,
});

export const pages = [
  page('site', 'Header, footer and shared labels', '', '', {
    nav: { shop: 'Shop', cart: 'Cart', account: 'Account', signIn: 'Sign in', ingredients: 'Food Ingredients', allIngredients: 'View all food ingredients', industries: 'Industries We Serve', allIndustries: 'View all industries', quality: 'Quality & Compliance', about: 'About Us', sample: 'Request R&D Sample', quote: 'Get Bulk Quote', b2b: 'Request B2B Quote', industrial: 'Industrial Use', blog: 'Blog', search: 'Search products', menu: 'Menu', close: 'Close', skip: 'Skip to content' },
    footer: {
      brand: 'Aushfoods: Complete Natural Ingredient Solutions for Every Industry. New Delhi, India.',
      pillarsTitle: 'Ingredient pillars', linksTitle: 'Quick links', contactTitle: 'Contact', emailLabel: 'Email', whatsappLabel: 'WhatsApp Export Desk',
      links: [
        { label: 'Request R&D Sample', href: '/request-sample' }, { label: 'Bulk Quote Builder', href: '/get-quote' },
        { label: 'Quality & Compliance', href: '/quality-compliance' }, { label: 'Contact Export Desk', href: '/contact' }, { label: 'Blog', href: '/blog' },
      ],
      tagline: 'Pure Ingredients. Global Impact.', productsTitle: 'Our Products',
      quick: [{ label: 'Shop', href: '/shop' }, { label: 'About Us', href: '/about' }, { label: 'Blog', href: '/blog' }, { label: 'Contact', href: '/contact' }],
      copyright: 'Aushfoods', privacy: 'Privacy policy', terms: 'Terms',
    },
    whatsapp: { label: 'WhatsApp us', message: 'Hello Aushfoods, I would like to enquire about ingredients.' },
    labels: {
      home: 'Home', getQuote: 'Get Quote', requestSample: 'Request R&D Sample', photo: 'Photo', specification: 'Specification', description: 'Description',
      form: 'Form & drying method', mesh: 'Mesh / cut size', purity: 'Purity / carrier policy', moisture: 'Max moisture content', keySpec: 'Key bioactive / quality spec',
      certifications: 'Certifications', packaging: 'Packaging', onRequest: 'Confirmed with your quote', applications: 'Industries', related: 'Related ingredients',
      product: 'Product', products: 'Ingredients', categories: 'Categories', search: 'Search this category', noResults: 'No match. You can still ask us for it.',
      askUnlisted: 'Request an unlisted ingredient', readMore: 'Read article', published: 'Published',
    },
  }),
  page('home', 'Home', 'Natural food ingredient exporter in India', 'Lab-verified dehydrated powders, botanical extracts, spices, flours and cold-pressed oils from India, standardized to your specs.', {
    hero: {
      headline: 'Complete Natural Ingredient Solutions for Every Industry.',
      subheadline: "Source lab-verified dehydrated food powders, botanical extracts, spices, functional flours, and cold-pressed oils directly from India's premier processing clusters, standardized to your exact technical specs and delivered globally.",
      primaryCta: 'Build Your Spec & Get Bulk Quote', secondaryCta: 'Order R&D Lab Sample',
      trust: ['Batch-Specific COA Verified', 'FSSAI, ISO 22000 & GMP Compliant', 'APEDA & Spices Board Registered', 'Global FOB & Air Cargo Export'],
      image: photos.hero,
      slides: pillars.map((x) => ({ title: x.shortName, text: x.summary, linkLabel: 'Explore specs & quote', href: `/food-ingredients/${x.slug}`, image: x.image })),
    },
    who: {
      title: "Bridging India's agricultural wealth with global formulation standards",
      paragraphs: [
        "India is one of the world's richest origins for fruits, vegetables, spices, medicinal herbs, and oilseeds, yet global buyers often struggle with fragmented suppliers, inconsistent lab specs, and complex export logistics.",
        'Aushfoods was founded in New Delhi to solve that gap.',
      ],
      linkLabel: 'About Aushfoods', image: photos.who,
    },
    pillars: { title: 'One Platform. Every Natural Ingredient Format.', subtitle: 'Browse our standardized catalog across 11 specialized categories, backed by full technical documentation and customizable mesh, moisture, and active-compound specs.', linkLabel: 'Explore specs & quote' },
    industries: { title: 'Complete Ingredient Solutions, Tailored to Your Industry', subtitle: 'Built for R&D formulators & global procurement teams', linkLabel: 'See industry' },
    steps: {
      title: 'Eliminate Supplier Guesswork. Source to Exact Spec.',
      items: [
        { title: 'Define your technical specs in seconds', text: 'Use our spec builder to select your ingredient, mesh size, drying method, moisture limit, and compliance requirements, or request a multi-product quote in one go.' },
        { title: 'Receive verified quotes & lab COAs', text: 'We match your exact parameters against audited Indian manufacturing facilities and share transparent FOB/CIF pricing alongside batch-specific Certificates of Analysis (COA).' },
        { title: 'Test R&D samples before you commit', text: 'Order 100g–500g lab samples shipped globally via DHL/FedEx within 3–4 days, with 100% of your sample fee credited back toward your first commercial order.' },
        { title: 'Quality control & export fulfillment', text: 'From pre-shipment NABL lab testing and export-grade packaging to customs clearance and phytosanitary documentation, Aushfoods manages your order end-to-end.' },
      ],
    },
    quality: {
      title: 'Verified before every dispatch', linkLabel: 'Our quality protocol', image: photos.quality,
      items: [
        { title: 'Audited partners', text: 'Vetted Indian processing units with active food-safety and facility registrations.' },
        { title: 'Batch COA', text: 'Physical specs, active markers, microbial safety and heavy-metal/pesticide compliance.' },
        { title: 'NABL verification', text: 'Independent pre-shipment testing on request.' },
        { title: 'Traceable packaging', text: 'Food-grade export packing with batch traceability and documents.' },
      ],
    },
    faq: { title: 'Before you enquire' },
    // Text and pictures of the current home design. Everything here is editable in Admin > Page text > Home.
    v2: {
      badge: 'Pure • Natural • Trusted', exploreCta: 'Explore Our Products', exploreHref: '/food-ingredients',
      // Edited in Admin > Hero slider.
      hero: {
        seconds: '6',
        slides: [
          { show: 'yes', tab: "Fruit & Veg", tabImage: photos.berries, badge: 'Pure • Natural • Trusted', titleTop: "Nature's", titleAccent: "Fruit Power", text: "Dehydrated and freeze-dried fruit and vegetable ingredients from India.", button: 'Explore Products', href: '/food-ingredients/fruits-vegetables-culinary-bases', features: [{ icon: 'leaf', text: '100% Natural' }, { icon: 'shield', text: 'Global Standards' }, { icon: 'globe', text: 'Worldwide Supply' }], image: photos.blueberries, style: 'cutout', decorations: [photos.strawberry, photos.blackberry, photos.berries] },
          { show: 'yes', tab: "Spices", tabImage: photos.turmeric, badge: 'Pure • Natural • Trusted', titleTop: "Pure Indian", titleAccent: "Spices", text: "Whole, ground and extract formats with batch documentation.", button: 'Explore Products', href: '/food-ingredients/spices-botanicals-extracts', features: [{ icon: 'leaf', text: '100% Natural' }, { icon: 'shield', text: 'Global Standards' }, { icon: 'globe', text: 'Worldwide Supply' }], image: photos.turmeric, style: 'photo', decorations: [photos.driedchilli, photos.p2, photos.hero] },
          { show: 'yes', tab: "Herbs & Extracts", tabImage: photos.p4, badge: 'Pure • Natural • Trusted', titleTop: "Botanical", titleAccent: "Extracts", text: "Spices and botanicals, specified to your needs.", button: 'Explore Products', href: '/food-ingredients/spices-botanicals-extracts/botanical-herbal-extracts', features: [{ icon: 'leaf', text: '100% Natural' }, { icon: 'shield', text: 'Global Standards' }, { icon: 'globe', text: 'Worldwide Supply' }], image: photos.p4, style: 'photo', decorations: [photos.nutra, photos.hero] },
          { show: 'yes', tab: "Seeds & Pulses", tabImage: photos.p3, badge: 'Pure • Natural • Trusted', titleTop: "Grains, Nuts", titleAccent: "& Pulses", text: "From Indian farms to global production lines.", button: 'Explore Products', href: '/food-ingredients/proteins-flours-nuts-dairy', features: [{ icon: 'leaf', text: '100% Natural' }, { icon: 'shield', text: 'Global Standards' }, { icon: 'globe', text: 'Worldwide Supply' }], image: photos.p3, style: 'photo', decorations: [photos.who] },
        ],
      },
      cards: [
        { title: 'Spices & Botanicals', href: '/food-ingredients/spices-botanicals-extracts', image: photos.hero },
        { title: 'Dried Chillies & Peppers', href: '/food-ingredients/spices-botanicals-extracts/whole-ground-spices-superfoods', image: photos.p2 },
        { title: 'Seeds & Pulses', href: '/food-ingredients/proteins-flours-nuts-dairy/nuts-seeds-dried-fruits-pulses', image: photos.p3 },
        { title: 'Herbs & Extracts', href: '/food-ingredients/spices-botanicals-extracts/botanical-herbal-extracts', image: photos.p4 },
        { title: 'Botanicals & Functional Powders', href: '/food-ingredients', image: photos.hero },
      ],
      features: [
        { title: '100% Natural', text: 'Pure & Chemical Free' }, { title: 'Global Standards', text: 'Quality You Can Trust' },
        { title: 'Worldwide Supply', text: 'On Time, Every Time' }, { title: 'Long-Term Partnership', text: 'Grow Together' },
      ],
      about: { eyebrow: 'About Aushfoods', title: "Bridging India's Agricultural Wealth with Global Markets", text: "India is one of the world's richest origins for fruits, vegetables, spices and herbs. We bring the best of Indian agriculture to the world with uncompromising quality and reliability.", cta: 'Know More About Us', image: photos.who },
      range: {
        eyebrow: 'Our Product Range', title: 'One Platform. Every Natural Ingredient Format.', text: 'From fruits and vegetables to spices, botanicals and more, find everything you need in one place.', cta: 'Explore All Products',
        items: [
          { title: 'Fruits, Vegetables & Culinary Bases', href: '/food-ingredients/fruits-vegetables-culinary-bases', image: photos.p1 },
          { title: 'Dehydrated & Freeze-Dried', href: '/food-ingredients/fruits-vegetables-culinary-bases/dehydrated-freeze-dried', image: photos.about },
          { title: 'Spices, Botanicals & Extracts', href: '/food-ingredients/spices-botanicals-extracts', image: photos.p2 },
          { title: 'Processed Spices & Seasonings', href: '/food-ingredients/spices-botanicals-extracts/whole-ground-spices-superfoods', image: photos.hero },
          { title: 'Grains, Pulses, Nuts & Dairy', href: '/food-ingredients/proteins-flours-nuts-dairy', image: photos.p3 },
          { title: 'Specialty Oils, Sweeteners & Additives', href: '/food-ingredients/specialty-oils-sweeteners-additives', image: photos.p4 },
        ],
      },
      wellness: { eyebrow: 'Nutrition & Wellness', title: 'Complete Ingredient Solutions, Tailored to Your Industry', text: 'From food and beverages to nutraceuticals, we deliver quality ingredients for a healthier, stronger tomorrow.', cta: 'Explore Our Solutions', image: photos.nutra },
      process: {
        eyebrow: 'Our Commitment', title: 'Eliminate Supplier Guesswork. Source to Exact Spec.',
        items: [
          { title: 'Tell Us What You Need', text: 'Share your specific requirements' }, { title: 'We Source the Best', text: 'Quality you can rely on' },
          { title: 'On-Time Delivery', text: 'Anywhere in the world' }, { title: 'Your Success', text: 'Our priority' },
        ],
      },
      // Add only real words from real customers. The section stays hidden until a quote is filled in.
      testimonials: { title: 'What our customers say', text: '', items: [{ quote: '', name: '', role: '' }] },
      faqText: 'Quick answers to common queries.',
      keyItems: {
        'fruits-vegetables-culinary-bases': 'Beetroot Powder, Moringa Powder, Mango Powder, Onion & Garlic Flakes, Freeze-Dried Pineapple Chunks, Aseptic Mango Pulp',
        'spices-botanicals-extracts': 'Curcumin 95% Extract, Ashwagandha Extract, Salem Turmeric, Tellicherry Black Pepper, Peppermint Oil, Black Pepper Oleoresin',
        'proteins-flours-nuts-dairy': 'Pea Protein Isolate, Sprouted Ragi & Jowar Flours, Green Banana Flour, Skimmed Milk Powder, Cashews, Chia & Sesame Seeds',
        'specialty-oils-sweeteners-additives': 'Cold-Pressed Mustard Oil, Moringa & Almond Oil, Kokum Butter, Stevia Reb-A, Organic Jaggery Powder, Guar & Xanthan Gum',
      },
      pillarCopy: {
        'fruits-vegetables-culinary-bases': 'Spray-dried and freeze-dried fruit & vegetable powders, dehydrated flakes, crispy fruit chunks, and aseptic culinary purees.',
        'spices-botanicals-extracts': 'Steam-sterilized whole and ground spices, high-assay herbal extracts, and pure essential oils & oleoresins.',
        'proteins-flours-nuts-dairy': 'Clean-label gluten-free flours, high-protein plant isolates, milk/whey powders, and sortex-cleaned nuts & seeds.',
        'specialty-oils-sweeteners-additives': 'Virgin seed oils, natural cosmetic butters, low-GI plant sweeteners, and functional hydrocolloids for texture and stability.',
      },
      cta: { title: 'Ready to source your next ingredient batch?', text: "Let's grow together with Aushfoods.", button: 'Contact Us' },
    },
    cta: { headline: 'Ready to source your next ingredient batch?', subtext: 'Configure your technical specs online in under 30 seconds and receive a tailored quote with lab COA details.', button: 'Launch Spec Builder & Get Quote' },
  }),
  page('food-ingredients', 'Food ingredients overview', 'Food ingredients catalog: 4 pillars, 11 categories', 'Fruit and vegetable powders, spices and extracts, proteins, flours, nuts, dairy, oils, sweeteners and additives.', {
    headline: 'Food Ingredients', intro: 'Four pillars, eleven categories, each specified to your mesh, moisture and active-compound requirements.',
  }),
  page('industries', 'Industries overview', 'Ingredients by industry', 'Ingredient solutions for nutraceuticals, bakery, beverages, personal care, snacks and dairy.', {
    headline: 'Complete Ingredient Solutions, Tailored to Your Industry', intro: 'Built for R&D formulators and global procurement teams.', categoriesTitle: 'Where to start', productsTitle: 'Selected ingredients',
  }),
  page('quality', 'Quality & compliance', 'Quality assurance and export compliance', 'Batch COA, audited manufacturing partners, third-party lab verification and traceable export packaging.', {
    headline: 'Uncompromising Quality. Verified Before Every Dispatch.',
    intro: 'In international ingredient sourcing, consistency is everything. Every batch shipped by Aushfoods undergoes strict multi-stage verification so your production line never faces surprises.',
    protocolTitle: 'Our 4-point quality assurance protocol', items: protocol, image: photos.quality,
  }),
  page('about', 'About us', 'About Aushfoods, New Delhi', 'Aushfoods is a New Delhi export partner for spec-verified natural ingredients.', {
    headline: "Bridging India's Agricultural Wealth with Global Formulation Standards.",
    paragraphs: [
      "India is one of the world's richest origins for fruits, vegetables, spices, medicinal herbs, and oilseeds, yet global buyers often struggle with fragmented suppliers, inconsistent lab specs, and complex export logistics.",
      'Aushfoods was founded in New Delhi to solve that gap. By combining deep agricultural sourcing networks with technology-driven specification matching, we act as a single, accountable export partner for food, beverage, nutraceutical, and personal care brands worldwide.',
      'Whether you need 250 grams for an R&D bench trial or a full container load standardized to strict international pharmacopeia and food-safety limits, Aushfoods delivers pure, spec-verified natural ingredients, on time and ready for production.',
    ],
    image: photos.about,
  }),
  page('contact', 'Contact', 'Contact the export desk', 'Email or WhatsApp the Aushfoods export desk in New Delhi.', {
    headline: 'Contact the export desk', intro: 'For pricing, send a quote request with your specification. For anything else, write to us.',
    emailLabel: 'Email', whatsappLabel: 'WhatsApp', addressLabel: 'Office',
  }),
  page('quote', 'Quote & sample form', 'Get a bulk quote', 'Send your ingredient specification and quantity and receive a quote with COA details.', {
    headline: 'Instant Bulk Quote & Spec Form', intro: 'Tell us what you need. Specifications fill in from the product where we have them, and you can edit every field.',
    steps: ['Product', 'Quantity', 'Specs', 'Contact'],
    fields: {
      sourceTitle: 'What are you looking to source?', pillar: 'Category pillar', allPillars: 'All pillars', product: 'Product / ingredient name', productHint: 'Type to search, or enter any ingredient', unlisted: 'Use as an unlisted ingredient', application: 'End application (optional)', applicationNone: 'Not specified',
      addProduct: 'Add another product to enquiry', remove: 'Remove', item: 'Product',
      quantityTitle: 'Required quantity & order type', orderType: 'Requirement type', bulk: 'Bulk commercial order', sample: 'R&D lab sample (100 g – 500 g)', quantity: 'Quantity needed', unit: 'Unit', grams: 'g', kg: 'kg', mt: 'Metric tons',
      specsTitle: 'Technical specifications', specsHint: 'Filled from the product where known. Edit as needed.', form: 'Form & drying method', mesh: 'Mesh / cut size', purity: 'Purity / carrier policy', moisture: 'Max moisture content', keySpec: 'Key bioactive / quality spec', certifications: 'Required certifications', packaging: 'Packaging', notes: 'Additional notes / custom specs (optional)',
      contactTitle: 'Where should we send your quote?', name: 'Your name', company: 'Company', phone: 'WhatsApp number (with country code)', email: 'Work email',
      next: 'Continue', back: 'Back', submit: 'Get Quote & COA Details', sending: 'Sending',
    },
    formOptions: ['Spray-Dried Powder', 'Freeze-Dried', 'Air-Dried Flakes', 'Whole', 'Ground', 'Extract', 'Oil', 'Paste / Puree', 'Concentrate'],
    purityOptions: ['100% Pure / Carrier-Free', 'Carrier allowed'],
    success: { title: 'Enquiry received', text: 'Our export desk will reply by email or WhatsApp.', again: 'Start another enquiry' },
    privacyNote: 'We use these details only to answer your enquiry.',
    privacyLink: 'Privacy policy',
    acknowledgement: { subject: 'We received your Aushfoods enquiry', body: 'Thank you. Our export desk has received your enquiry and will reply with pricing and COA details.', signoff: 'Aushfoods export desk\nNew Delhi, India' },
  }),
  page('shop', 'Shop, cart and account', 'Shop ingredients online', 'Order pack sizes of natural food ingredients online.', {
    headline: 'Shop', intro: 'Ready pack sizes. For bulk volumes or custom specifications, ask for a quote.',
    filters: { search: 'Search', pillar: 'Pillar', allPillars: 'All pillars', category: 'Category', allCategories: 'All categories', min: 'Min price', max: 'Max price', inStock: 'In stock only', sort: 'Sort by', sortName: 'Name', sortPriceAsc: 'Price: low to high', sortPriceDesc: 'Price: high to low', sortNew: 'Newest', apply: 'Apply', reset: 'Reset' },
    list: { empty: 'Nothing is listed for sale yet, or nothing matches these filters.', results: 'items', from: 'From', outOfStock: 'Out of stock', previous: 'Previous', next: 'Next', page: 'Page' },
    product: { choose: 'Choose options', retry: 'Try again', pack: 'Pack size', qty: 'Quantity', add: 'Add to cart', added: 'Added to cart', viewCart: 'View cart', bulk: 'Need more? Get a bulk quote', specs: 'View full specification', taxNote: 'Tax is added at checkout where it applies.' },
    cart: { title: 'Your cart', empty: 'Your cart is empty.', browse: 'Browse the shop', remove: 'Remove', subtotal: 'Subtotal', tax: 'Tax', discount: 'Discount', total: 'Total', signInFirst: 'Sign in to place the order', checkout: 'Delivery and payment', name: 'Your name', company: 'Company', address: 'Delivery address', note: 'Order note (optional)', state: 'State', chooseState: 'Choose your state', gstin: 'GSTIN (optional, for your invoice)', razorpay: 'Pay online (UPI, card, net banking)', payNow: 'Pay now', paid: 'Payment received', invoice: 'Download invoice (PDF)', payment: 'Payment', cod: 'Cash on delivery', bank: 'Bank transfer (we send the details)', place: 'Place order', placing: 'Placing order', unavailable: 'Some items are no longer available and were left out.' },
    login: { title: 'Sign in or register', intro: 'We send a one-time code to your WhatsApp.', phone: 'Mobile number', phoneHint: '10-digit Indian number, or start with + and your country code', send: 'Send code', code: '6-digit code', verify: 'Verify and continue', change: 'Change number', resend: 'Send again' },
    account: { title: 'Your account', details: 'Your details', name: 'Name', company: 'Company', email: 'Email', address: 'Address', phone: 'Mobile', save: 'Save', saved: 'Saved', orders: 'Your orders', noOrders: 'No orders yet.', allStatuses: 'All statuses', order: 'Order', date: 'Date', status: 'Status', total: 'Total', signOut: 'Sign out', placed: 'Thank you. Your order is placed.' },
  }),
  page('sample', 'R&D sample page heading', 'Request an R&D lab sample', 'Order 100 g to 500 g lab samples shipped worldwide before you commit to a bulk order.', {
    headline: 'Request an R&D Lab Sample', intro: '100g–500g lab samples shipped globally via DHL/FedEx within 3–4 days, with 100% of your sample fee credited back toward your first commercial order.', submit: 'Request Sample & COA Details',
  }),
  page('blog', 'Blog', 'Ingredient sourcing notes', 'Notes on specifications, documentation and sourcing from India.', { headline: 'Blog', intro: 'Notes on specifications, documentation and sourcing.', empty: 'No articles yet.' }),
  page('privacy', 'Privacy policy', 'Privacy policy', 'How Aushfoods handles enquiry data.', {
    headline: 'Privacy policy',
    body: [
      '## What we collect', 'When you send an enquiry we collect your name, company, WhatsApp number, email address and the product details you enter.',
      '## Why', 'We use it to prepare quotes and samples and to reply to you. We pass product specifications, without your identity, to manufacturing partners.',
      '## Who processes it', 'Our hosting provider, email provider, Meta (WhatsApp), Cloudflare (security check) and, where analytics is enabled, Google Analytics.',
      '## Your choices', 'Email exports@aushfoods.com to see, correct or delete your data.',
    ].join('\n\n'),
  }),
  page('terms', 'Terms', 'Website terms', 'Terms for using the Aushfoods website.', {
    headline: 'Terms',
    body: [
      '## Enquiries', 'Information on this website is not an offer. Prices, availability and specifications are confirmed only in a written quotation.',
      '## Specifications', 'The Certificate of Analysis for the supplied batch and the agreed purchase contract govern product specifications.',
      '## Content', 'Do not copy site content without permission. Photographs are credited to their authors.',
    ].join('\n\n'),
  }),
  ...[
    ['refund', 'Refund & return policy', [
      ['Scope', ['This policy covers orders placed on this website. Bulk and custom-specification orders follow the written quotation and purchase contract, which take priority over this page.']],
      ['Returns', ['Food ingredients are perishable and batch-controlled, so opened, used or wrongly stored goods cannot be returned.', 'We accept a claim where the goods are damaged in transit, are not the item ordered, or do not match the Certificate of Analysis of the supplied batch.']],
      ['How to claim', ['Email exports@aushfoods.com as soon as you receive the goods, with your order number, photos of the pack and label, and a short description of the problem. Keep the goods and packing until we reply.']],
      ['Refunds', ['Where a claim is accepted we replace the goods or refund the amount paid for them. Refunds go to the original payment method. The time to appear in your account depends on your bank or payment provider.']],
      ['Sample fees', ['The fee for an R&D lab sample is credited back toward your first commercial order.']],
    ]],
    ['cancellation', 'Cancellation policy', [
      ['Before confirmation', ['You can cancel an unpaid order from your account while its status is Placed.']],
      ['After confirmation or payment', ['Write to exports@aushfoods.com with your order number. We can cancel if the order has not been packed or dispatched.']],
      ['Custom and bulk orders', ['Orders made or blended to your specification follow the cancellation terms in the written quotation or contract.']],
    ]],
    ['shipping', 'Shipping & delivery policy', [
      ['Where we ship', ['We ship within India and export worldwide. Commercial export orders are quoted FOB or CIF, including air cargo.']],
      ['Samples', ['Lab samples of 100 g to 500 g travel by DHL or FedEx within 3 to 4 days.']],
      ['Delivery time and charges', ['The delivery time and freight charge for your order are confirmed with you before dispatch.']],
      ['Customs and import rules', ['The buyer is responsible for import permits, duties and taxes in the destination country unless the written quotation says otherwise.']],
    ]],
    ['disclaimer', 'Disclaimer', [
      ['General information', ['Content on this website is for general information for business buyers. It is not an offer, and it may change without notice.']],
      ['No health claims', ['Nothing here is medical or nutritional advice, or a claim that an ingredient diagnoses, treats, cures or prevents any disease.']],
      ['Your responsibility', ['Buyers are responsible for testing suitability and for meeting the laws and labelling rules that apply to their finished product.']],
      ['Specifications and images', ['The Certificate of Analysis of the supplied batch governs specifications. Photographs are illustrative and natural products vary in colour and size.']],
    ]],
    ['cookie', 'Cookie policy', [
      ['Cookies we need', ['We use a sign-in cookie so your account and cart work, and your browser stores the cart before you sign in.']],
      ['Security and analytics', ['Cloudflare may set cookies for the security check on forms. If analytics is enabled, Google Analytics sets its own cookies.']],
      ['Your choices', ['You can block or delete cookies in your browser. Sign-in will not work without the sign-in cookie.']],
    ]],
  ].map(([key, title, sections]) =>
    page(key, title, title, `${title} of Aushfoods.`, {
      headline: title,
      body: sections.map(([h, ps]) => `<h2>${h}</h2>${ps.map((t) => `<p>${t}</p>`).join('')}`).join(''),
    }),
  ),
  page('notfound', 'Page not found (404)', 'Page not found', '', { headline: 'This page is not in the catalog', text: 'The address may have changed.', home: 'Go to the home page', catalog: 'Browse food ingredients' }),
];

export const faqs = [
  { question: 'What is the minimum order quantity?', answer: 'MOQ depends on the product and grade. We confirm it with your quote.' },
  { question: 'Can I get a sample first?', answer: 'Yes. Order 100g–500g lab samples, shipped via DHL/FedEx within 3–4 days. 100% of your sample fee is credited back toward your first commercial order.' },
  { question: 'Which documents come with a shipment?', answer: 'A batch-specific Certificate of Analysis, plus export documentation such as Phytosanitary certificate, Certificate of Origin, MSDS and Halal/Kosher where applicable.' },
  { question: 'How is the product packed?', answer: 'Food-grade HDPE drums, multi-wall kraft bags with aluminum/PE liners, or nitrogen-flushed pouches, with full batch traceability.' },
  { question: 'How do you ship?', answer: 'We quote FOB or CIF for commercial orders, including air cargo. Lab samples travel by DHL or FedEx.' },
];

export const posts = [
  {
    title: 'Understanding Batch COAs, HPLC Assays & NABL Lab Testing',
    slug: 'understanding-batch-coas-hplc-assays-nabl-testing',
    excerpt: 'How every Aushfoods shipment is verified for moisture, mesh size, active markers, heavy metals, and microbial safety before export dispatch.',
    body: `In international ingredient sourcing, consistency across every batch is critical for your formulation and regulatory compliance.

## What Every Batch COA Covers
- **Physical Specifications:** Mesh / cut size, bulk density, colour, and moisture limits (typically < 5% for spray-dried powders).
- **Active Compound Markers:** Verified via **HPLC / HPTLC** (for example, Curcuminoids ≥ 95%, Withanolides ≥ 2.5–5%, Betanin ≥ 0.8%) or **GC-MS** for essential oils.
- **Microbial Safety:** Total plate count, yeast & mould, and absence of *E. coli* and *Salmonella*.
- **Heavy Metals & Pesticides:** Tested against strict USP/EU MRL and Aflatoxin limits.

## Third-Party NABL Verification
Upon buyer request, pre-shipment samples are independently verified at accredited laboratories such as **SGS, Eurofins, or Intertek** prior to container stuffing, alongside Phytosanitary, Certificate of Origin, MSDS, and Halal/Kosher documentation.`,
    author: 'Aushfoods Quality Desk',
    image: { url: '/images/indian/step-specialist.jpg', alt: 'Indian agricultural specialist inspecting fresh seedlings in greenhouse', credit: 'Aushfoods', creditUrl: '' },
    publishedAt: new Date('2026-12-10T09:00:00Z'),
    order: 1,
    published: true,
    seo: {
      title: 'Batch COA, HPLC Assays & NABL Lab Testing Guide',
      description: 'Learn how Aushfoods verifies natural food ingredients with batch-specific COAs, HPLC/GC-MS assays, and NABL third-party lab testing.',
    },
  },
  {
    title: 'How to Evaluate R&D Lab Samples Before Bulk Contracting',
    slug: 'how-to-evaluate-rd-lab-samples-before-bulk-contracting',
    excerpt: 'A practical checklist for R&D formulators ordering 100g–500g lab samples shipped globally via DHL/FedEx in 3–4 days.',
    body: `Before committing to a commercial pallet or container load, validating an ingredient on your own bench saves time, cost, and production risk.

## 1. Match Your Exact Processing Spec
Start by locking in drying method (spray-dried, freeze-dried, or air-dried), mesh size (60–120 mesh or 200+ mesh for cosmetics), carrier policy (100% pure / carrier-free vs. maltodextrin), and maximum moisture.

## 2. Run Solubility, Colour & Sensory Checks
Test dispersion in water, pH stability inside your beverage or gummy base, and heat retention for bakery applications. Compare the lab sample directly against the attached **batch-specific Certificate of Analysis**.

## 3. Sample Fee Credited Back
Aushfoods dispatches **100g–500g lab samples globally via DHL/FedEx within 3–4 days**, with **100% of your sample fee credited back** toward your first commercial order.`,
    author: 'Aushfoods Export Desk',
    image: { url: '/images/indian/about-farmer.jpg', alt: 'Indian farmer holding fresh woven basket of tomatoes, chillies and herbs', credit: 'Aushfoods', creditUrl: '' },
    publishedAt: new Date('2026-12-16T09:00:00Z'),
    order: 2,
    published: true,
    seo: {
      title: 'R&D Lab Sample Evaluation Checklist for Food Ingredients',
      description: 'How to test 100g–500g natural ingredient samples for solubility, colour, sensory fit, and COA match before bulk ordering.',
    },
  },
  {
    title: 'Choosing Between Spray-Dried, Freeze-Dried & Air-Dried Formats',
    slug: 'spray-dried-vs-freeze-dried-vs-air-dried-ingredients',
    excerpt: 'Compare solubility, flavour retention, shelf life, and cost across dehydrated fruit, vegetable, and botanical ingredients from India.',
    body: `Selecting the right drying method directly shapes product performance, clean-label claims, and landed unit cost.

## Spray-Dried Powders
Best for **beverages, smoothies, instant mixes, and nutraceutical blends**. Produces fine free-flowing 80–100 mesh powders with strong water solubility and high batch consistency.

## Freeze-Dried (FD) Slices, Chunks & Powders
Ideal for **premium snacking, cereal inclusions, chocolates, and bakery**. Removes moisture at low temperature to preserve vibrant natural colour, aroma, crisp texture, and heat-sensitive nutrients (moisture < 4–5%).

## Air-Dried Flakes & Powders
Cost-effective choice for **seasonings, soups, sauces, and ready-to-eat meals** — including red & white onion flakes, garlic granules, spinach powder, and moringa leaf powder.`,
    author: 'Aushfoods Technical Team',
    image: { url: '/images/indian/industry-woman-farmer.jpg', alt: 'Indian woman farmer carrying freshly harvested vegetables in wooden crate', credit: 'Aushfoods', creditUrl: '' },
    publishedAt: new Date('2026-12-22T09:00:00Z'),
    order: 3,
    published: true,
    seo: {
      title: 'Spray-Dried vs Freeze-Dried vs Air-Dried Food Ingredients',
      description: 'Compare solubility, nutrition, texture, and cost to choose the right dehydrated format for your food or supplement product.',
    },
  },
];
