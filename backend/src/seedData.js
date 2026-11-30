export const BRAND_META = {
  name: 'SAINTV&SOUTH',
  originCity: 'Cairo, Egypt',
  season: 'ARCHIVE 04 — CAIRO STUDIO EDITION',
  subseason: '100% EXTRA-LONG STAPLE EGYPTIAN COTTON · CRAFTED IN EGYPT · LIMITED RUNS',
  tagline:
    'Contemporary Egyptian streetwear house crafting heavyweight 480–520 GSM Egyptian cotton knitwear, mineral-dyed jersey, and clean architectural tailoring.',
  freeShippingThresholdEgp: 4500
};

export const CURRENCIES = {
  EGP: { code: 'EGP', symbol: 'EGP ', rate: 1, decimals: 0 },
  USD: { code: 'USD', symbol: '$', rate: 0.0204, decimals: 0 },
  EUR: { code: 'EUR', symbol: '€', rate: 0.0188, decimals: 0 }
};

export const GOVERNORATES = [
  { name: 'Cairo', shippingEgp: 85, eta: '24h Express Courier' },
  { name: 'Giza', shippingEgp: 95, eta: '24h Express Courier' },
  { name: 'Alexandria', shippingEgp: 120, eta: '24–48h Express Courier' },
  { name: 'Red Sea / El Gouna', shippingEgp: 145, eta: '48h Coastal Express' },
  { name: 'North Coast', shippingEgp: 145, eta: '48h Coastal Express' },
  { name: 'Other Governorates', shippingEgp: 135, eta: '2–3 Business Days' },
  { name: 'International DHL Express', shippingEgp: 950, eta: '3–5 Business Days Worldwide' }
];

export const ATELIER_PILLARS = [
  {
    index: '01',
    title: '100% Extra-Long Staple Egyptian Cotton',
    copy: 'Custom-spun from extra-long staple Egyptian cotton fibers for unmatched softness, zero pilling, and a structured 480–520 GSM boxy drape.'
  },
  {
    index: '02',
    title: 'Small-Batch Mineral Pigment Dye',
    copy: 'Garment-dyed and enzyme-washed locally in small studio batches for zero shrinkage and understated tonal depth.'
  },
  {
    index: '03',
    title: 'Numbered Studio Editions',
    copy: 'Patterned in our Cairo studio in strictly capped 150-piece seasonal runs with woven edition labels and 24h domestic courier.'
  }
];

export const SIZE_GUIDE = {
  cm: [
    { size: 'XS', chest: '57', length: '64', shoulder: '53', sleeve: '58' },
    { size: 'S', chest: '60', length: '66', shoulder: '55', sleeve: '59.5' },
    { size: 'M', chest: '63', length: '68.5', shoulder: '57', sleeve: '61' },
    { size: 'L', chest: '66', length: '71', shoulder: '59', sleeve: '62.5' },
    { size: 'XL', chest: '69', length: '73.5', shoulder: '61', sleeve: '64' }
  ],
  in: [
    { size: 'XS', chest: '22.4', length: '25.2', shoulder: '20.9', sleeve: '22.8' },
    { size: 'S', chest: '23.6', length: '26.0', shoulder: '21.7', sleeve: '23.4' },
    { size: 'M', chest: '24.8', length: '27.0', shoulder: '22.4', sleeve: '24.0' },
    { size: 'L', chest: '26.0', length: '28.0', shoulder: '23.2', sleeve: '24.6' },
    { size: 'XL', chest: '27.2', length: '28.9', shoulder: '24.0', sleeve: '25.2' }
  ]
};

export const PRODUCTS_SEED = [
  {
    id: 'atelier-knit-periwinkle',
    sku: 'SVS-04-K01',
    title: 'Atelier 480 GSM Heavy Knit — Periwinkle',
    category: 'Knitwear',
    color: 'Periwinkle Blue',
    colorHex: '#7d8fd4',
    priceEgp: 2850,
    gsm: '480 GSM',
    badge: 'Drop 04',
    origin: 'Cairo Studio, Egypt',
    silhouette: 'Boxy Drop-Shoulder',
    modelSpec: '185 cm / 6\'1" — wears size M',
    stockStatus: 'In stock · 24h Express',
    pairedWithId: 'tailored-trouser-slate',
    siblings: [
      { id: 'atelier-knit-periwinkle', label: 'Periwinkle', hex: '#7d8fd4' },
      { id: 'atelier-knit-sage', label: 'Botanical Sage', hex: '#7c907d' },
      { id: 'atelier-knit-oxblood', label: 'Oxblood', hex: '#632631' },
      { id: 'atelier-knit-midnight', label: 'Midnight Ink', hex: '#282d38' }
    ],
    description:
      'Signature SAINTV&SOUTH 5-gauge heavyweight crewneck knitted from 100% extra-long staple Egyptian cotton. Features architectural dropped shoulders, double-ribbed collar, and tonal chest embroidery.',
    detailsList: [
      '100% extra-long staple Egyptian combed cotton (480 GSM)',
      'Custom 5-gauge knit structure, hand-finished in Egypt',
      'Tonal high-density SAINTV&SOUTH chest emblem',
      'Pre-shrunk enzyme wash for zero torque'
    ],
    careCopy: 'Cold hand wash or 20°C delicate cycle inside out. Dry flat in shade.',
    primaryImg: '/assets/sweater-blue-front.jpg',
    hoverImg: '/assets/sweater-blue-back.jpg',
    gallery: [
      { src: '/assets/sweater-blue-front.jpg', label: '01 Front', alt: 'Atelier heavy knit front studio view' },
      { src: '/assets/sweater-blue-back.jpg', label: '02 Back', alt: 'Atelier heavy knit back studio view' },
      { src: '/assets/sweater-blue-flat.jpg', label: '03 Flat-lay', alt: 'Atelier heavy knit flat-lay detail' }
    ]
  },
  {
    id: 'fisherman-rib-basalt',
    sku: 'SVS-04-K02',
    title: 'Fisherman 520 GSM Rib Sweater — Basalt',
    category: 'Knitwear',
    color: 'Basalt Charcoal',
    colorHex: '#4a4c4e',
    priceEgp: 3100,
    gsm: '520 GSM',
    badge: 'Bestseller',
    origin: 'Cairo Studio, Egypt',
    silhouette: 'Relaxed Cropped',
    modelSpec: '183 cm / 6\'0" — wears size L',
    stockStatus: 'In stock · 24h Express',
    pairedWithId: 'tailored-trouser-slate',
    siblings: [
      { id: 'fisherman-rib-basalt', label: 'Basalt Charcoal', hex: '#4a4c4e' },
      { id: 'fisherman-rib-taupe', label: 'Warm Taupe', hex: '#7a6f63' },
      { id: 'fisherman-rib-forest', label: 'Deep Pine', hex: '#394c40' }
    ],
    description:
      'Heavy 520 GSM shaker-ribbed pullover spun from multi-ply twisted Egyptian cotton yarns for three-dimensional vertical texture and structured drape.',
    detailsList: [
      '100% twisted multi-ply Egyptian cotton (520 GSM)',
      'Full cardigan-stitch architectural rib structure',
      'Reinforced saddle-shoulder seam construction',
      'Numbered Archive 04 interior woven label'
    ],
    careCopy: 'Gentle cold wash inside laundry bag. Reshape damp and dry flat.',
    primaryImg: '/assets/sweater-grey-front.jpg',
    hoverImg: '/assets/sweater-grey-flat.jpg',
    gallery: [
      { src: '/assets/sweater-grey-front.jpg', label: '01 Front', alt: 'Fisherman rib sweater front view' },
      { src: '/assets/sweater-grey-flat.jpg', label: '02 Flat-lay', alt: 'Fisherman rib sweater flat-lay' },
      { src: '/assets/lookbook-coastal.jpg', label: '03 Editorial', alt: 'Coastal campaign look' }
    ]
  },
  {
    id: 'heavy-boxy-tee-limestone',
    sku: 'SVS-04-T01',
    title: 'Heavyweight 295 GSM Boxy Tee — Limestone',
    category: 'Tops',
    color: 'Limestone White',
    colorHex: '#f5f5f3',
    priceEgp: 1450,
    gsm: '295 GSM',
    badge: 'Essential',
    origin: 'Crafted in Egypt',
    silhouette: 'Boxy Wide-Sleeve',
    modelSpec: '176 cm / 5\'9" — wears size S',
    stockStatus: 'In stock · 24h Express',
    pairedWithId: 'officer-trouser-espresso',
    siblings: [
      { id: 'heavy-boxy-tee-limestone', label: 'Limestone White', hex: '#f5f5f3' }
    ],
    description:
      'Compact-spun from extra-long staple Egyptian cotton at a crisp 295 GSM weight with a high-tension 30mm ribbed collar engineered to hold its structure wash after wash.',
    detailsList: [
      '100% single-origin Egyptian cotton jersey (295 GSM)',
      '30mm high-recovery bound mock-ribbed neckline',
      'Dropped shoulder with wide elbow-grazing sleeves',
      'Clean blind-stitched sleeve and waist hems'
    ],
    careCopy: 'Machine wash cold 30°C with like whites. Line dry; steam or iron on reverse.',
    primaryImg: '/assets/tee-olive-front.jpg',
    hoverImg: '/assets/detail-tee-white.jpg',
    gallery: [
      { src: '/assets/tee-olive-front.jpg', label: '01 Front', alt: 'Limestone white boxy tee' },
      { src: '/assets/detail-tee-white.jpg', label: '02 Detail', alt: 'Boxy tee collar and sleeve detail' },
      { src: '/assets/lookbook-rack.jpg', label: '03 Archive', alt: 'Egyptian cotton jersey archive' }
    ]
  },
  {
    id: 'funnel-zip-set-sand',
    sku: 'SVS-04-S01',
    title: 'Brushed Twill Funnel Zip Set — Warm Sand',
    category: 'Sets',
    color: 'Warm Sand',
    colorHex: '#cbbba4',
    priceEgp: 4200,
    gsm: '390 GSM',
    badge: 'Archive 04',
    origin: 'Cairo Studio, Egypt',
    silhouette: 'Oversized Two-Piece',
    modelSpec: '175 cm / 5\'9" — wears size S',
    stockStatus: 'Low stock · 6 sets left',
    pairedWithId: 'heavy-boxy-tee-limestone',
    siblings: [
      { id: 'funnel-zip-set-sand', label: 'Warm Sand', hex: '#cbbba4' },
      { id: 'funnel-zip-set-stone', label: 'Stone Ash', hex: '#9ea0a2' }
    ],
    description:
      'Two-piece funnel-neck zip blouson and wide-leg trouser cut from peached Egyptian cotton gabardine in warm sand with a concealed two-way metal zipper.',
    detailsList: [
      '100% peached Egyptian cotton cavalry twill (390 GSM)',
      'Two-way brushed nickel front zipper',
      'Hidden interior drawcord waist on wide trouser',
      'Deep welt pockets + interior phone/card pocket'
    ],
    careCopy: 'Gentle 30°C wash zipped closed. Hang dry and steam.',
    primaryImg: '/assets/tracksuit-sand-front.jpg',
    hoverImg: '/assets/detail-zip-sand.jpg',
    gallery: [
      { src: '/assets/tracksuit-sand-front.jpg', label: '01 Front', alt: 'Warm sand funnel set front view' },
      { src: '/assets/detail-zip-sand.jpg', label: '02 Detail', alt: 'Funnel zip blouson studio detail' },
      { src: '/assets/lookbook-portrait.jpg', label: '03 Campaign', alt: 'Golden-hour campaign portrait' }
    ]
  },
  {
    id: 'atelier-knit-sage',
    sku: 'SVS-04-K03',
    title: 'Mineral-Dyed 480 GSM Heavy Knit — Sage',
    category: 'Knitwear',
    color: 'Botanical Sage',
    colorHex: '#7c907d',
    priceEgp: 2850,
    gsm: '480 GSM',
    badge: 'New Drop',
    origin: 'Cairo Studio, Egypt',
    silhouette: 'Boxy Drop-Shoulder',
    modelSpec: '185 cm / 6\'1" — wears size M',
    stockStatus: 'In stock · 24h Express',
    pairedWithId: 'tailored-trouser-slate',
    siblings: [
      { id: 'atelier-knit-periwinkle', label: 'Periwinkle', hex: '#7d8fd4' },
      { id: 'atelier-knit-sage', label: 'Botanical Sage', hex: '#7c907d' },
      { id: 'atelier-knit-oxblood', label: 'Oxblood', hex: '#632631' },
      { id: 'atelier-knit-midnight', label: 'Midnight Ink', hex: '#282d38' }
    ],
    description:
      'Garment-dyed in muted botanical sage. Knitted at 480 GSM from pure extra-long staple Egyptian cotton with subtle enzyme-washed seam highs.',
    detailsList: [
      '100% extra-long staple Egyptian combed cotton (480 GSM)',
      'Small-batch botanical mineral pigment bath',
      'Boxy cropped torso with dropped shoulder seams',
      'Chunky 2x2 rib collar, cuffs, and waistband'
    ],
    careCopy: 'Hand wash cold inside out. Dry flat away from direct sunlight.',
    primaryImg: '/assets/sweater-sage-front.jpg',
    hoverImg: '/assets/sweater-sage-back.jpg',
    gallery: [
      { src: '/assets/sweater-sage-front.jpg', label: '01 Front', alt: 'Botanical sage heavy knit front view' },
      { src: '/assets/sweater-sage-back.jpg', label: '02 Back', alt: 'Botanical sage heavy knit back view' },
      { src: '/assets/sweater-sage-flat.jpg', label: '03 Flat-lay', alt: 'Botanical sage heavy knit flat-lay' }
    ]
  },
  {
    id: 'atelier-knit-oxblood',
    sku: 'SVS-04-K04',
    title: 'Structured 500 GSM Knit Hoodie — Oxblood',
    category: 'Knitwear',
    color: 'Deep Oxblood',
    colorHex: '#632631',
    priceEgp: 3250,
    gsm: '500 GSM',
    badge: 'Limited 150',
    origin: 'Cairo Studio, Egypt',
    silhouette: 'Boxy Hooded Knit',
    modelSpec: '185 cm / 6\'1" — wears size M',
    stockStatus: 'Limited · 8 pieces left',
    pairedWithId: 'tailored-trouser-slate',
    siblings: [
      { id: 'atelier-knit-periwinkle', label: 'Periwinkle', hex: '#7d8fd4' },
      { id: 'atelier-knit-sage', label: 'Botanical Sage', hex: '#7c907d' },
      { id: 'atelier-knit-oxblood', label: 'Oxblood', hex: '#632631' },
      { id: 'atelier-knit-midnight', label: 'Midnight Ink', hex: '#282d38' }
    ],
    description:
      'Deep merlot-oxblood pigment edition of our 500 GSM hooded knitwear, engineered with a double-layered cord-free hood that holds sculptural volume.',
    detailsList: [
      '100% heavyweight Egyptian cotton knit (500 GSM)',
      'Double-lined drawcord-free architectural hood',
      'Hand-linked shoulder and armhole seams',
      'Capped run of 150 numbered pieces'
    ],
    careCopy: 'Cold hand wash separately. Dry flat on a towel.',
    primaryImg: '/assets/sweater-oxblood-front.jpg',
    hoverImg: '/assets/sweater-oxblood-back.jpg',
    gallery: [
      { src: '/assets/sweater-oxblood-front.jpg', label: '01 Front', alt: 'Oxblood knit hoodie front view' },
      { src: '/assets/sweater-oxblood-back.jpg', label: '02 Back', alt: 'Oxblood knit hoodie back view' },
      { src: '/assets/sweater-oxblood-flat.jpg', label: '03 Flat-lay', alt: 'Oxblood knit hoodie flat-lay' }
    ]
  },
  {
    id: 'tailored-trouser-slate',
    sku: 'SVS-04-B01',
    title: 'Double-Pleat Wide Tailored Trouser — Slate',
    category: 'Bottoms',
    color: 'Basalt Slate',
    colorHex: '#3e4247',
    priceEgp: 2950,
    gsm: '360 GSM',
    badge: null,
    origin: 'Cairo Studio, Egypt',
    silhouette: 'Wide Full-Length',
    modelSpec: '176 cm / 5\'9" — wears size S',
    stockStatus: 'In stock · 24h Express',
    pairedWithId: 'fisherman-rib-basalt',
    siblings: [
      { id: 'tailored-trouser-slate', label: 'Basalt Slate', hex: '#3e4247' },
      { id: 'officer-trouser-espresso', label: 'Espresso', hex: '#4e3b31' }
    ],
    description:
      'Architectural wide-leg tailored trouser cut with deep front double pleats, an extended hook-and-bar waist tab, and a clean pooling straight hem.',
    detailsList: [
      'Dense 360 GSM cotton-wool suiting gabardine',
      'Extended hook-and-bar waist tab with YKK zip fly',
      'Sharp pressed front crease and buttoned welt back pockets',
      'Breathable soft cotton knee lining'
    ],
    careCopy: 'Dry clean or gentle cold cycle. Steam press along front pleats.',
    primaryImg: '/assets/tee-slate-front.jpg',
    hoverImg: '/assets/detail-trouser-slate.jpg',
    gallery: [
      { src: '/assets/tee-slate-front.jpg', label: '01 Studio', alt: 'Slate wide double-pleat trouser' },
      { src: '/assets/detail-trouser-slate.jpg', label: '02 Detail', alt: 'Double-pleat tailoring detail' },
      { src: '/assets/sweater-grey-flat.jpg', label: '03 Pairing', alt: 'Basalt knitwear pairing' }
    ]
  },
  {
    id: 'fisherman-rib-taupe',
    sku: 'SVS-04-K05',
    title: 'Fisherman 520 GSM Rib Sweater — Warm Taupe',
    category: 'Knitwear',
    color: 'Warm Taupe',
    colorHex: '#7a6f63',
    priceEgp: 3100,
    gsm: '520 GSM',
    badge: 'Archive 04',
    origin: 'Cairo Studio, Egypt',
    silhouette: 'Relaxed Cropped',
    modelSpec: '183 cm / 6\'0" — wears size L',
    stockStatus: 'In stock · 24h Express',
    pairedWithId: 'officer-trouser-espresso',
    siblings: [
      { id: 'fisherman-rib-basalt', label: 'Basalt Charcoal', hex: '#4a4c4e' },
      { id: 'fisherman-rib-taupe', label: 'Warm Taupe', hex: '#7a6f63' },
      { id: 'fisherman-rib-forest', label: 'Deep Pine', hex: '#394c40' }
    ],
    description:
      'Warm earth-toned taupe colorway of our 520 GSM shaker-ribbed Egyptian cotton pullover, finished with saddle shoulders and a structured boxy hem.',
    detailsList: [
      '100% twisted multi-ply Egyptian cotton (520 GSM)',
      'Warm mineral taupe pigment bath',
      'Full cardigan-stitch vertical rib relief',
      'Reinforced collar and cuff recovery'
    ],
    careCopy: 'Cold gentle wash in mesh bag. Dry flat.',
    primaryImg: '/assets/sweater-taupe-front.jpg',
    hoverImg: '/assets/sweater-taupe-flat.jpg',
    gallery: [
      { src: '/assets/sweater-taupe-front.jpg', label: '01 Front', alt: 'Warm taupe fisherman rib sweater' },
      { src: '/assets/sweater-taupe-flat.jpg', label: '02 Flat-lay', alt: 'Warm taupe rib sweater flat-lay' },
      { src: '/assets/lookbook-coastal.jpg', label: '03 Editorial', alt: 'Coastal knitwear editorial' }
    ]
  },
  {
    id: 'atelier-knit-midnight',
    sku: 'SVS-04-K06',
    title: 'Nocturne 480 GSM Heavy Knit — Midnight Ink',
    category: 'Knitwear',
    color: 'Midnight Ink',
    colorHex: '#282d38',
    priceEgp: 2850,
    gsm: '480 GSM',
    badge: null,
    origin: 'Cairo Studio, Egypt',
    silhouette: 'Boxy Drop-Shoulder',
    modelSpec: '185 cm / 6\'1" — wears size M',
    stockStatus: 'In stock · 24h Express',
    pairedWithId: 'tailored-trouser-slate',
    siblings: [
      { id: 'atelier-knit-periwinkle', label: 'Periwinkle', hex: '#7d8fd4' },
      { id: 'atelier-knit-sage', label: 'Botanical Sage', hex: '#7c907d' },
      { id: 'atelier-knit-oxblood', label: 'Oxblood', hex: '#632631' },
      { id: 'atelier-knit-midnight', label: 'Midnight Ink', hex: '#282d38' }
    ],
    description:
      'Deep obsidian-ink colorway of our 480 GSM Egyptian cotton crewneck, stone-enzyme washed for a clean matte finish.',
    detailsList: [
      '100% extra-long staple Egyptian combed cotton (480 GSM)',
      'Deep midnight-ink garment dye bath',
      'Wide chest block with cropped ribbed waist',
      'Stealth tonal SAINTV&SOUTH embroidery'
    ],
    careCopy: 'Cold gentle wash inside out. Dry flat.',
    primaryImg: '/assets/sweater-ink-front.jpg',
    hoverImg: '/assets/sweater-ink-back.jpg',
    gallery: [
      { src: '/assets/sweater-ink-front.jpg', label: '01 Front', alt: 'Midnight ink heavy knit front' },
      { src: '/assets/sweater-ink-back.jpg', label: '02 Back', alt: 'Midnight ink heavy knit back' },
      { src: '/assets/sweater-ink-flat.jpg', label: '03 Flat-lay', alt: 'Midnight ink heavy knit flat-lay' }
    ]
  },
  {
    id: 'officer-trouser-espresso',
    sku: 'SVS-04-B02',
    title: 'Single-Pleat Officer Twill Trouser — Espresso',
    category: 'Bottoms',
    color: 'Espresso Brown',
    colorHex: '#4e3b31',
    priceEgp: 2750,
    gsm: '350 GSM',
    badge: 'New Drop',
    origin: 'Cairo Studio, Egypt',
    silhouette: 'Wide Straight',
    modelSpec: '176 cm / 5\'9" — wears size S',
    stockStatus: 'In stock · 24h Express',
    pairedWithId: 'heavy-boxy-tee-limestone',
    siblings: [
      { id: 'officer-trouser-espresso', label: 'Espresso', hex: '#4e3b31' },
      { id: 'tailored-trouser-slate', label: 'Basalt Slate', hex: '#3e4247' }
    ],
    description:
      'Single-pleat wide officer trouser cut from high-density 350 GSM Egyptian compact cotton twill in rich espresso brown, enzyme-softened for an effortless drape.',
    detailsList: [
      '100% Egyptian compact cotton cavalry twill (350 GSM)',
      'High-rise waist with single deep front pleat',
      'Natural corozo buttons and reinforced belt loops',
      '24cm leg opening engineered for clean sneaker stack'
    ],
    careCopy: 'Machine wash 30°C gentle. Hang dry and warm steam.',
    primaryImg: '/assets/tee-espresso-front.jpg',
    hoverImg: '/assets/detail-trouser-espresso.jpg',
    gallery: [
      { src: '/assets/tee-espresso-front.jpg', label: '01 Studio', alt: 'Espresso pleated twill trouser' },
      { src: '/assets/detail-trouser-espresso.jpg', label: '02 Detail', alt: 'Espresso twill pleat detail' },
      { src: '/assets/lookbook-rack.jpg', label: '03 Capsule', alt: 'Egyptian cotton capsule' }
    ]
  },
  {
    id: 'funnel-zip-set-stone',
    sku: 'SVS-04-O01',
    title: 'Brushed Twill Funnel Blouson — Stone Ash',
    category: 'Outerwear',
    color: 'Stone Ash',
    colorHex: '#9ea0a2',
    priceEgp: 3650,
    gsm: '390 GSM',
    badge: 'Atelier',
    origin: 'Cairo Studio, Egypt',
    silhouette: 'Boxy Funnel Blouson',
    modelSpec: '175 cm / 5\'9" — wears size S',
    stockStatus: 'Limited · 5 pieces left',
    pairedWithId: 'tailored-trouser-slate',
    siblings: [
      { id: 'funnel-zip-set-stone', label: 'Stone Ash', hex: '#9ea0a2' },
      { id: 'funnel-zip-set-sand', label: 'Warm Sand', hex: '#cbbba4' }
    ],
    description:
      'Cool architectural stone-ash blouson jacket and matching wide trouser tailored in 390 GSM peached Egyptian cotton twill with a two-way metal zipper.',
    detailsList: [
      '100% peached Egyptian cotton cavalry twill (390 GSM)',
      'Standing funnel collar with concealed two-way zip',
      'Dropped shoulder boxy blouson proportion',
      'Deep welt side pockets + internal chest pocket'
    ],
    careCopy: 'Gentle 30°C wash zipped closed. Hang dry and steam.',
    primaryImg: '/assets/tracksuit-stone-front.jpg',
    hoverImg: '/assets/detail-zip-stone.jpg',
    gallery: [
      { src: '/assets/tracksuit-stone-front.jpg', label: '01 Studio', alt: 'Stone ash funnel blouson studio view' },
      { src: '/assets/detail-zip-stone.jpg', label: '02 Detail', alt: 'Stone ash funnel collar detail' },
      { src: '/assets/lookbook-spread.jpg', label: '03 Archive', alt: 'Studio archive overview' }
    ]
  },
  {
    id: 'fisherman-rib-forest',
    sku: 'SVS-04-K07',
    title: 'Fisherman 520 GSM Rib Sweater — Deep Pine',
    category: 'Knitwear',
    color: 'Deep Pine',
    colorHex: '#394c40',
    priceEgp: 3100,
    gsm: '520 GSM',
    badge: 'Limited',
    origin: 'Cairo Studio, Egypt',
    silhouette: 'Relaxed Cropped',
    modelSpec: '183 cm / 6\'0" — wears size L',
    stockStatus: 'In stock · 24h Express',
    pairedWithId: 'tailored-trouser-slate',
    siblings: [
      { id: 'fisherman-rib-basalt', label: 'Basalt Charcoal', hex: '#4a4c4e' },
      { id: 'fisherman-rib-taupe', label: 'Warm Taupe', hex: '#7a6f63' },
      { id: 'fisherman-rib-forest', label: 'Deep Pine', hex: '#394c40' }
    ],
    description:
      'Deep forest-pine edition of our 520 GSM multi-ply shaker-ribbed pullover, knitted with architectural saddle shoulders and heavyweight cuff tension.',
    detailsList: [
      '100% twisted multi-ply Egyptian cotton (520 GSM)',
      'Deep pine mineral dye finish',
      'Three-dimensional cardigan-stitch rib structure',
      'Numbered Archive 04 woven interior label'
    ],
    careCopy: 'Gentle cold wash inside laundry bag. Dry flat.',
    primaryImg: '/assets/sweater-forest-front.jpg',
    hoverImg: '/assets/sweater-forest-flat.jpg',
    gallery: [
      { src: '/assets/sweater-forest-front.jpg', label: '01 Front', alt: 'Deep pine fisherman rib sweater' },
      { src: '/assets/sweater-forest-flat.jpg', label: '02 Flat-lay', alt: 'Deep pine rib sweater flat-lay' },
      { src: '/assets/sweater-sage-flat.jpg', label: '03 Gauge', alt: 'Botanical knitwear gauge comparison' }
    ]
  }
];

export const LOOKBOOK_TILES_SEED = [
  {
    src: '/assets/lookbook-spread.jpg',
    alt: 'Studio floor index of SAINTV&SOUTH Drop 04',
    label: 'Archive 04 — Studio Floor Index',
    tag: 'Drop 04',
    productId: 'atelier-knit-periwinkle'
  },
  {
    src: '/assets/lookbook-rack.jpg',
    alt: 'Egyptian cotton jersey and 460 GSM fleece flat-lay',
    label: 'Heavyweight Egyptian Jersey',
    tag: 'Egyptian Cotton',
    productId: 'heavy-boxy-tee-limestone'
  },
  {
    src: '/assets/lookbook-portrait.jpg',
    alt: 'Golden-hour campaign portrait',
    label: 'Funnel Twill Tailoring',
    tag: 'Outerwear',
    productId: 'funnel-zip-set-stone'
  },
  {
    src: '/assets/lookbook-coastal.jpg',
    alt: 'Dusk knitwear editorial',
    label: '520 GSM Fisherman Knitwear',
    tag: 'Knitwear',
    productId: 'fisherman-rib-taupe'
  },
  {
    src: '/assets/sweater-oxblood-flat.jpg',
    alt: 'Oxblood 500 GSM heavy knit flat-lay',
    label: '500 GSM Oxblood Edition',
    tag: 'Limited 150',
    productId: 'atelier-knit-oxblood'
  },
  {
    src: '/assets/sweater-sage-flat.jpg',
    alt: 'Botanical sage 480 GSM knit flat-lay',
    label: 'Botanical Mineral Dye',
    tag: '480 GSM Knit',
    productId: 'atelier-knit-sage'
  }
];
