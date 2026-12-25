import photos from './photos.json' with { type: 'json' };

export const pillars = [
  { slug: 'fruits-vegetables-culinary-bases', name: 'Fruits, Vegetables & Culinary Bases', shortName: 'Fruits & Veg Powders', image: photos.p1,
    summary: 'Spray-dried and freeze-dried fruit & vegetable powders, dehydrated flakes, crispy fruit chunks, and aseptic culinary purees.' },
  { slug: 'spices-botanicals-extracts', name: 'Spices, Botanicals & Extracts', shortName: 'Spices & Extracts', image: photos.p2,
    summary: 'Steam-sterilized whole and ground spices, high-assay herbal extracts, and pure essential oils & oleoresins.' },
  { slug: 'proteins-flours-nuts-dairy', name: 'Proteins, Flours, Nuts & Dairy', shortName: 'Proteins, Flours & Dairy', image: photos.p3,
    summary: 'Clean-label gluten-free flours, high-protein plant isolates, milk/whey powders, and sortex-cleaned nuts & seeds.' },
  { slug: 'specialty-oils-sweeteners-additives', name: 'Specialty Oils, Sweeteners & Additives', shortName: 'Oils, Sweeteners & Additives', image: photos.p4,
    summary: 'Virgin seed oils, natural cosmetic butters, low-GI plant sweeteners, and functional hydrocolloids for texture and stability.' },
];

/** [pillar index, slug, name, products] in the order of the category list. */
export const categories = [
  [0, 'dehydrated-freeze-dried', 'Dehydrated & Freeze-Dried Fruits, Veg, Powders & Flakes', ['Spray-Dried Powders', 'Beetroot Powder', 'Moringa Powder', 'Mango Powder', 'Onion Flakes', 'Garlic Flakes', 'Freeze-Dried Berries', 'Freeze-Dried Pineapple Chunks']],
  [0, 'culinary-pastes-purees-concentrates', 'Culinary Pastes, Purees & Fruit Concentrates', ['Aseptic Mango Pulp', 'Tomato Paste', 'Tamarind Concentrate', 'Ginger-Garlic Paste']],
  [1, 'whole-ground-spices-superfoods', 'Whole & Ground Spices / Superfoods', ['Turmeric (Salem)', 'Black Pepper (Tellicherry)', 'Cumin', 'Cardamom', 'Psyllium Husk', 'Makhana']],
  [1, 'botanical-herbal-extracts', 'Standardized Botanical & Herbal Extracts', ['Curcumin 95% Extract', 'Ashwagandha Extract', 'Boswellia Extract', 'Green Tea Extract', 'Shilajit']],
  [1, 'essential-oils-spice-oleoresins', 'Essential Oils & Spice Oleoresins', ['Peppermint Oil', 'Lemongrass Oil', 'Tea Tree Oil', 'Black Pepper Oleoresin', 'Paprika Oleoresin']],
  [2, 'plant-proteins-functional-flours', 'Plant Proteins & Functional / Gluten-Free Flours', ['Pea Protein Isolate', 'Rice Protein Isolate', 'Sprouted Ragi Flour', 'Sprouted Jowar Flour', 'Green Banana Flour', 'Chickpea Flour']],
  [2, 'dairy-egg-ingredients', 'Dairy & Egg Ingredients (Powders & Solids)', ['Skimmed Milk Powder', 'Whole Milk Powder', 'Whey Protein Concentrate (WPC)', 'Whey Protein Isolate (WPI)', 'Caseinates', 'Anhydrous Milk Fat', 'Egg Powders']],
  [2, 'nuts-seeds-dried-fruits-pulses', 'Nuts, Seeds, Dried Fruits & Pulses', ['Cashews', 'Raisins', 'Sesame Seeds', 'Chia Seeds', 'Pumpkin Kernels', 'Flax Kernels', 'Desiccated Coconut', 'Pulses']],
  [3, 'carrier-oils-natural-butters', 'Cold-Pressed Carrier Oils & Natural Butters', ['Mustard Oil', 'Virgin Coconut Oil', 'Moringa Oil', 'Almond Oil', 'Castor Oil', 'Kokum Butter', 'Mango Butter']],
  [3, 'sweeteners-syrups-sugar-alternatives', 'Sweeteners, Syrups & Sugar Alternatives', ['Organic Jaggery Powder', 'Coconut Sugar', 'Stevia Reb-A', 'Monk Fruit', 'Liquid Glucose', 'Honey']],
  [3, 'additives-hydrocolloids-preservatives', 'Food Additives, Hydrocolloids & Preservatives', ['Guar Gum', 'Xanthan Gum', 'Pectin', 'Lecithin', 'Citric Acid', 'Natural Antioxidants']],
];

// Only values stated in the client's files. Everything else stays empty until the client fills it in.
export const productSpecs = {
  'Beetroot Powder': {
    form: 'Spray-Dried Powder', mesh: '100 Mesh', purity: '100% Pure / Carrier-Free', moisture: '< 5.0%',
    keySpec: 'Betanin ≥ 0.8%, Water-Soluble', certifications: ['FSSAI', 'ISO 22000', 'Heavy Metals & Microbial COA'],
  },
  'Curcumin 95% Extract': { keySpec: 'Curcumin 95%' },
  'Stevia Reb-A': { keySpec: 'Reb-A' },
};

export const industries = [
  { slug: 'nutraceuticals-supplements', name: 'Nutraceuticals & Dietary Supplements', image: photos.nutra, cats: [3, 0, 5],
    tagline: 'Standardized Botanicals & Active Ingredients for Next-Gen Nutrition.',
    altTagline: 'Complete Lab-Verified Extracts, Powders & Proteins for Supplement Brands.',
    details: 'High-bioavailability extracts, spray-dried fruit powders, and plant proteins backed by HPLC assays and strict heavy-metal testing.',
    keyPitch: 'High bioavailability, HPLC-verified active markers, and strict heavy-metal/microbial compliance.' },
  { slug: 'bakery-confectionery', name: 'Bakery & Confectionery', image: photos.bakery, cats: [5, 0, 7],
    tagline: 'Clean-Label Flours, Fruit Powders & Natural Colors Built for the Oven.',
    altTagline: 'Complete Functional Ingredient Solutions for Modern Bakeries.',
    details: 'Heat-stable natural colors, gluten-free ancient grain flours, dried fruit inclusions, and low-moisture baking mixes.',
    keyPitch: 'Heat-stable colors, gluten-free millet/fruit flours, dried fruit inclusions, and low-moisture mixes.' },
  { slug: 'beverages-functional-drinks', name: 'Beverages, Smoothies & Functional Drinks', image: photos.beverages, cats: [0, 1, 9, 10],
    tagline: '100% Water-Soluble Powders, Concentrates & Natural Sweeteners That Dissolve Clean.',
    altTagline: 'Complete Plant-Based Ingredient Solutions for Beverages & Mixes.',
    details: 'Zero-sediment spray-dried powders, fruit concentrates, stevia/monk fruit sweeteners, and natural stabilizers.',
    keyPitch: 'Zero-sediment spray-dried powders, fruit purees, stevia/monk fruit sweeteners, and natural hydrocolloids.' },
  { slug: 'personal-care-cosmetics', name: 'Personal Care & Cosmetics', image: photos.care, cats: [3, 8, 4],
    tagline: 'Micro-Fine Botanicals, Cold-Pressed Oils & Pure Actives for Clean Beauty.',
    altTagline: 'Complete Cosmetic-Grade Herbal & Oil Ingredients for Skincare & Haircare.',
    details: '200+ mesh herbal powders, virgin carrier oils, natural butters, and IFRA/MSDS-compliant essential oils.',
    keyPitch: '200+ mesh micro-fine herbal powders, virgin carrier oils, natural butters, and IFRA/MSDS-compliant essential oils.' },
  { slug: 'snacks-seasonings-ready-to-eat', name: 'Snacks, Seasonings & Ready-to-Eat Foods', image: photos.snacks, cats: [2, 0, 4, 1],
    tagline: 'Bold Spices, Dehydrated Vegetables & Flavor Bases for Savory Innovation.',
    altTagline: 'Complete Seasoning, Flake & Spice Solutions for Food Processors.',
    details: 'ETO-free steam-sterilized spices, uniform onion/garlic flakes, spice oleoresins, and culinary concentrates.',
    keyPitch: 'Steam-sterilized spices, uniform onion/garlic flakes, spice oleoresins, and tomato/tamarind concentrates.' },
  { slug: 'dairy-ice-cream-plant-based', name: 'Dairy, Ice Cream & Plant-Based Alternatives', image: photos.dairy, cats: [1, 5, 6, 10, 7],
    tagline: 'Rich Fruit Purees, Proteins & Natural Stabilizers for Creamy Formulations.',
    altTagline: 'Complete Dairy, Plant-Protein & Inclusion Solutions for Frozen & Chilled Foods.',
    details: 'Aseptic fruit pulps, dairy & plant proteins, guar/xanthan gums, and nut/fruit inclusions.',
    keyPitch: 'Aseptic mango/fruit pulps, milk & pea proteins, guar/xanthan gums, and nut/dried-fruit inclusions.' },
];
