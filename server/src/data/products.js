const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;
const SHOE_SIZES = ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'];
const KIDS_SHOE_SIZES = ['UK 10K', 'UK 11K', 'UK 12K', 'UK 13K', 'UK 1', 'UK 2'];
const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const KIDS_CLOTHING_SIZES = ['4-5Y', '6-7Y', '8-9Y', '10-11Y', '12-13Y'];
const ONE_SIZE = ['One Size'];

// Original VEGAM catalogue: 200 products across Men / Women / Kids and
// shoes / clothing / accessories. Prices in INR. Images: Unsplash.
// 30 curated products (stable ids p1-p30, referenced by seed reviews) plus
// 170 deterministically generated products (p31-p200) — same catalogue on
// every boot/seed, no randomness at runtime.
const curated = [
  { _id: 'p1', name: 'Velocity Runner X1', category: 'running', gender: 'men', type: 'shoes', price: 8999, mrp: 11999, rating: 4.8, reviews: 412, featured: true, newArrival: true, colour: 'Volt / Black', sizes: SHOE_SIZES, image: img('photo-1542291026-7eec264c27ff'), description: 'A feather-light daily trainer with a responsive foam midsole and breathable engineered mesh. Built for tempo days and race-day PBs alike.' },
  { _id: 'p2', name: 'AeroGlide Pro', category: 'running', gender: 'women', type: 'shoes', price: 12999, mrp: 15999, rating: 4.9, reviews: 286, featured: true, newArrival: true, colour: 'White / Crimson', sizes: SHOE_SIZES, image: img('photo-1595950653106-6c9ebd614d3a'), description: 'Carbon-infused propulsion plate wrapped in nitrogen foam for maximum energy return over long distances.' },
  { _id: 'p3', name: 'TrailBlaze GTX', category: 'running', gender: 'men', type: 'shoes', price: 10499, mrp: 13499, rating: 4.6, reviews: 198, featured: false, newArrival: false, colour: 'Stone / Olive', sizes: SHOE_SIZES, image: img('photo-1600185365483-26d7a4cc7519'), description: 'Grippy multi-surface outsole and a water-resistant upper that shrugs off monsoon trails and wet city streets.' },
  { _id: 'p4', name: 'Court Classic 84', category: 'lifestyle', gender: 'women', type: 'shoes', price: 5999, mrp: 7999, rating: 4.7, reviews: 623, featured: true, newArrival: false, colour: 'Triple White', sizes: SHOE_SIZES, image: img('photo-1549298916-b41d501d3772'), description: 'A clean retro silhouette in full-grain leather. Pairs with everything from denim to tailored trousers.' },
  { _id: 'p5', name: 'Retro Wave Low', category: 'lifestyle', gender: 'women', type: 'shoes', price: 6999, mrp: 8999, rating: 4.5, reviews: 341, featured: false, newArrival: true, colour: 'Sunset Yellow', sizes: SHOE_SIZES, image: img('photo-1560769629-975ec94e6a86'), description: '80s-inspired colour blocking, plush collar padding and a cushioned insole for all-day street comfort.' },
  { _id: 'p6', name: 'Metro Knit Slip-On', category: 'lifestyle', gender: 'men', type: 'shoes', price: 4999, mrp: 6499, rating: 4.4, reviews: 517, featured: false, newArrival: false, colour: 'Charcoal Knit', sizes: SHOE_SIZES, image: img('photo-1491553895911-0055eca6402d'), description: 'Sock-fit knit upper with a soft foam sole — the everyday commuter shoe you will reach for daily.' },
  { _id: 'p7', name: 'Hoops Dominator', category: 'basketball', gender: 'men', type: 'shoes', price: 11999, mrp: 14999, rating: 4.8, reviews: 264, featured: true, newArrival: true, colour: 'Black / Volt', sizes: SHOE_SIZES, image: img('photo-1608231387042-66d1773070a5'), description: 'High-top ankle support, herringbone traction and impact-absorbing cushioning for explosive cuts and landings.' },
  { _id: 'p8', name: 'Skyhook Elite', category: 'basketball', gender: 'men', type: 'shoes', price: 15999, mrp: 18999, rating: 4.9, reviews: 179, featured: true, newArrival: false, colour: 'Royal / White', sizes: SHOE_SIZES, image: img('photo-1606107557195-0e29a4b5b4aa'), description: 'Our flagship court shoe: dual-density foam, carbon shank and a lockdown lacing system trusted in clutch moments.' },
  { _id: 'p9', name: 'Street Court Mid', category: 'basketball', gender: 'kids', type: 'shoes', price: 4499, mrp: 5999, rating: 4.5, reviews: 302, featured: false, newArrival: false, colour: 'Grey / Orange', sizes: KIDS_SHOE_SIZES, image: img('photo-1603808033192-082d6919d3e1'), description: 'Durable outdoor-court rubber and a mid-cut collar — made for young ballers who play till sunset.' },
  { _id: 'p10', name: 'IronFlex Trainer', category: 'training', gender: 'men', type: 'shoes', price: 7499, mrp: 9999, rating: 4.7, reviews: 438, featured: true, newArrival: true, colour: 'Black / White', sizes: SHOE_SIZES, image: img('photo-1517836357463-d25dfeac3438'), description: 'Flat, stable heel for heavy lifts with a flexible forefoot for conditioning circuits. One shoe, whole workout.' },
  { _id: 'p11', name: 'CoreStability XT', category: 'training', gender: 'women', type: 'shoes', price: 6499, mrp: 8499, rating: 4.6, reviews: 289, featured: false, newArrival: false, colour: 'Navy / Lime', sizes: SHOE_SIZES, image: img('photo-1571019613454-1cb2f99b2d8b'), description: 'Lateral support wings and a grippy outsole keep you planted through sled pushes, lunges and agility drills.' },
  { _id: 'p12', name: 'FlexMotion Studio', category: 'training', gender: 'women', type: 'shoes', price: 5499, mrp: 7499, rating: 4.4, reviews: 356, featured: false, newArrival: true, colour: 'Blush / White', sizes: SHOE_SIZES, image: img('photo-1552346154-21d32810aba3'), description: 'Barefoot-feel flexibility with studio-ready style — ideal for HIIT, mobility work and light training days.' },
  { _id: 'p13', name: 'Junior Sprint Bolt', category: 'running', gender: 'kids', type: 'shoes', price: 3499, mrp: 4499, rating: 4.6, reviews: 214, featured: true, newArrival: true, colour: 'Blue / Volt', sizes: KIDS_SHOE_SIZES, image: img('photo-1514989940723-e8e51635b782'), description: 'Lightweight kids racer with easy hook-and-loop straps and a grippy sole for school sports day glory.' },
  { _id: 'p14', name: 'PulseRide Knit', category: 'running', gender: 'women', type: 'shoes', price: 7999, mrp: 9999, rating: 4.7, reviews: 167, featured: false, newArrival: true, colour: 'Coral / White', sizes: SHOE_SIZES, image: img('photo-1597045566677-8cf032ed6634'), description: 'Breathable one-piece knit with soft daily-mile cushioning, tuned for morning runs along the coast.' },
  { _id: 'p15', name: 'DriMove Training Tee', category: 'training', gender: 'men', type: 'clothing', price: 1499, mrp: 1999, rating: 4.6, reviews: 842, featured: true, newArrival: false, colour: 'Black', sizes: CLOTHING_SIZES, image: img('photo-1521572163474-6864f9cf17ab'), description: 'Sweat-wicking training t-shirt with a regular athletic fit. Dries fast between sets and washes.' },
  { _id: 'p16', name: 'Vegam Cloud Hoodie', category: 'lifestyle', gender: 'men', type: 'clothing', price: 3499, mrp: 4499, rating: 4.8, reviews: 391, featured: true, newArrival: true, colour: 'Charcoal', sizes: CLOTHING_SIZES, image: img('photo-1556821840-3a63f95609a7'), description: 'Brushed fleece hoodie with a kangaroo pocket and ribbed cuffs — post-workout comfort, street-ready look.' },
  { _id: 'p17', name: 'FlexRun Shorts 7in', category: 'running', gender: 'men', type: 'clothing', price: 1799, mrp: 2299, rating: 4.5, reviews: 268, featured: false, newArrival: false, colour: 'Navy', sizes: CLOTHING_SIZES, image: img('photo-1591195853828-11db59a44f6b'), description: 'Feather-light 7-inch running shorts with a zip phone pocket and split hem for full stride freedom.' },
  { _id: 'p18', name: 'AirFlow Crop Tee', category: 'training', gender: 'women', type: 'clothing', price: 1399, mrp: 1799, rating: 4.6, reviews: 523, featured: true, newArrival: true, colour: 'White', sizes: CLOTHING_SIZES, image: img('photo-1509631179647-0177331693ae'), description: 'Breathable cropped training tee with dropped shoulders — made to move through every rep.' },
  { _id: 'p19', name: 'Sculpt High-Rise Leggings', category: 'training', gender: 'women', type: 'clothing', price: 2499, mrp: 3299, rating: 4.8, reviews: 914, featured: true, newArrival: false, colour: 'Deep Plum', sizes: CLOTHING_SIZES, image: img('photo-1518310383802-640c2de311b2'), description: 'Squat-proof, four-way stretch leggings with a high-rise waistband and side phone pocket.' },
  { _id: 'p20', name: 'StormShield Jacket', category: 'running', gender: 'women', type: 'clothing', price: 4999, mrp: 6499, rating: 4.7, reviews: 156, featured: false, newArrival: true, colour: 'Olive', sizes: CLOTHING_SIZES, image: img('photo-1551028719-00167b16eac5'), description: 'Water-resistant running jacket with reflective trims and packable hood for monsoon miles.' },
  { _id: 'p21', name: 'Kids Graphic Tee', category: 'lifestyle', gender: 'kids', type: 'clothing', price: 999, mrp: 1299, rating: 4.5, reviews: 187, featured: false, newArrival: false, colour: 'Sun Yellow', sizes: KIDS_CLOTHING_SIZES, image: img('photo-1503919545889-aef636e10ad4'), description: 'Soft cotton kids t-shirt with a bold Vegam bolt graphic. Pre-shrunk and playground-proof.' },
  { _id: 'p22', name: 'Kids Zip Hoodie', category: 'lifestyle', gender: 'kids', type: 'clothing', price: 1999, mrp: 2599, rating: 4.7, reviews: 143, featured: true, newArrival: true, colour: 'Sky Blue', sizes: KIDS_CLOTHING_SIZES, image: img('photo-1476234251651-f353703a034d'), description: 'Cosy zip-up hoodie for kids with ribbed cuffs and a split kangaroo pocket for treasures.' },
  { _id: 'p23', name: 'Kids Play Shorts', category: 'training', gender: 'kids', type: 'clothing', price: 899, mrp: 1199, rating: 4.4, reviews: 98, featured: false, newArrival: false, colour: 'Red', sizes: KIDS_CLOTHING_SIZES, image: img('photo-1519238263530-99bdd11df2ea'), description: 'Quick-dry kids shorts with an elastic drawstring waist — built for running, jumping and repeat.' },
  { _id: 'p24', name: 'Vegam Snapback Cap', category: 'lifestyle', gender: 'men', type: 'accessories', price: 999, mrp: 1299, rating: 4.5, reviews: 356, featured: false, newArrival: false, colour: 'Black / Volt', sizes: ONE_SIZE, image: img('photo-1588850561407-ed78c282e89b'), description: 'Structured six-panel cap with embroidered bolt logo and adjustable snap closure.' },
  { _id: 'p25', name: 'RunLite Visor Cap', category: 'running', gender: 'women', type: 'accessories', price: 899, mrp: 1199, rating: 4.4, reviews: 121, featured: false, newArrival: true, colour: 'White', sizes: ONE_SIZE, image: img('photo-1521369909029-2afed882baee'), description: 'Feather-light running cap with sweat-wicking band and reflective hits for early starts.' },
  { _id: 'p26', name: 'Duffle Gym Bag 25L', category: 'training', gender: 'men', type: 'accessories', price: 2499, mrp: 3299, rating: 4.7, reviews: 289, featured: true, newArrival: false, colour: 'Black', sizes: ONE_SIZE, image: img('photo-1553062407-98eeb64c6a62'), description: '25-litre training duffle with a separate shoe garage, wet pocket and padded shoulder strap.' },
  { _id: 'p27', name: 'Steel Hydra Bottle 1L', category: 'training', gender: 'women', type: 'accessories', price: 1299, mrp: 1699, rating: 4.8, reviews: 642, featured: true, newArrival: false, colour: 'Matte Teal', sizes: ONE_SIZE, image: img('photo-1602143407151-7111542de6e8'), description: 'Double-wall insulated steel bottle keeps water cold for 24 hours. Leak-proof flip cap.' },
  { _id: 'p28', name: 'Cushion Crew Socks (3-Pack)', category: 'running', gender: 'men', type: 'accessories', price: 699, mrp: 899, rating: 4.6, reviews: 733, featured: false, newArrival: false, colour: 'White / Grey / Black', sizes: ONE_SIZE, image: img('photo-1586350977771-b3b0abd50c82'), description: 'Arch-support crew socks with cushioned heel and toe. Three pairs, zero blisters.' },
  { _id: 'p29', name: 'Sweat Wristbands (Pair)', category: 'basketball', gender: 'women', type: 'accessories', price: 499, mrp: 699, rating: 4.3, reviews: 88, featured: false, newArrival: false, colour: 'Volt', sizes: ONE_SIZE, image: img('photo-1571019613454-1cb2f99b2d8b'), description: 'Absorbent terry wristbands that keep sweat off your grip and your shot on target.' },
  { _id: 'p30', name: 'Kids Bolt Cap', category: 'lifestyle', gender: 'kids', type: 'accessories', price: 799, mrp: 999, rating: 4.6, reviews: 76, featured: false, newArrival: true, colour: 'Blue', sizes: ONE_SIZE, image: img('photo-1514327605112-b887c0e61c0a'), description: 'Adjustable kids cap with a bright bolt print and soft inner sweatband.' },
];


/* ---------------- Deterministic catalogue generator ---------------- */
// Seeded PRNG (mulberry32) so generated products are identical on every
// boot, seed and machine — stable ids, names, prices and images.
function mulberry32(seed) {
  return function next() {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261228);
const pick = (arr, i) => arr[i % arr.length];
const randInt = (min, max) => min + Math.floor(rand() * (max - min + 1));
// Round to a realistic Indian retail price ending (…99 / …499 / …999).
const priceIn = (min, max) => Math.max(399, Math.round(randInt(min, max) / 100) * 100 - 1);

const COLOURS = ['Black / Volt', 'White / Crimson', 'Navy / Lime', 'Charcoal', 'Royal Blue', 'Sunset Orange', 'Olive / Stone', 'Triple White', 'Coral / White', 'Deep Plum', 'Sky Blue', 'Graphite / Red', 'Mint / White', 'Sand / Brown', 'Electric Yellow', 'Midnight Teal'];

// Unsplash photo pools matched by product kind (fallback graphic covers any
// dead link in the UI). Format matches the curated products above.
const IMAGES = {
  shoes: ['photo-1542291026-7eec264c27ff', 'photo-1595950653106-6c9ebd614d3a', 'photo-1600185365483-26d7a4cc7519', 'photo-1549298916-b41d501d3772', 'photo-1560769629-975ec94e6a86', 'photo-1491553895911-0055eca6402d', 'photo-1608231387042-66d1773070a5', 'photo-1606107557195-0e29a4b5b4aa', 'photo-1603808033192-082d6919d3e1', 'photo-1514989940723-e8e51635b782', 'photo-1597045566677-8cf032ed6634', 'photo-1460353581641-37baddab0fa2', 'photo-1605348532760-6753d2c43329', 'photo-1600269452121-4f2416e55c28', 'photo-1556906781-9a412961c28c', 'photo-1543508282-6319a3e2621f', 'photo-1525966222134-fcfa99b8ae77', 'photo-1560343090-f0409e92791a', 'photo-1595341888016-a392ef81b7de', 'photo-1607522370275-f14206abe5d3', 'photo-1539185441755-769473a23570', 'photo-1449505278894-297fdb3edbc1', 'photo-1512374382149-233c42b6a83b', 'photo-1584735175315-9d5df23860e6'],
  tee: ['photo-1521572163474-6864f9cf17ab', 'photo-1576566588028-4147f3842f27', 'photo-1583743814966-8936f5b7be1a', 'photo-1618354691373-d851c5c3a990', 'photo-1620799140408-edc6dcb6d633', 'photo-1523381210434-271e8be1f52b', 'photo-1503341504253-dff4815485f1', 'photo-1581655353564-df123a1eb820'],
  hoodie: ['photo-1556821840-3a63f95609a7', 'photo-1578681994506-b8f463449011', 'photo-1611312449408-cece6aa65c3d', 'photo-1509942774463-acf339cf87d5', 'photo-1564557287817-3785e38ec1f5'],
  shorts: ['photo-1591195853828-11db59a44f6b', 'photo-1565084888279-aca607ecce0c', 'photo-1594633312681-425c7b97ccd1', 'photo-1584865288642-42078afe6942'],
  pants: ['photo-1542272604-787c3835535d', 'photo-1541099649105-f69ad21f3246', 'photo-1594633312681-425c7b97ccd1', 'photo-1517445312882-bc9910d016b7', 'photo-1552902865-b72c031ac5ea'],
  leggings: ['photo-1518310383802-640c2de311b2', 'photo-1506629082955-511b1aa562c8', 'photo-1544367567-0f2fcb009e0b', 'photo-1592432678016-e910b452f9a2'],
  jacket: ['photo-1551028719-00167b16eac5', 'photo-1591047139829-d91aecb6caea', 'photo-1544923246-77307dd654cb', 'photo-1520975954732-35dd22299614'],
  kidsClothing: ['photo-1503919545889-aef636e10ad4', 'photo-1476234251651-f353703a034d', 'photo-1519238263530-99bdd11df2ea', 'photo-1445796886651-d31a2c15f3c9', 'photo-1471286174890-9c112ffca5b4'],
  cap: ['photo-1588850561407-ed78c282e89b', 'photo-1521369909029-2afed882baee', 'photo-1534215754734-18e55d13e346', 'photo-1556306535-0f09a537f0a3', 'photo-1514327605112-b887c0e61c0a', 'photo-1529958030586-3aae4ca485ff'],
  bag: ['photo-1553062407-98eeb64c6a62', 'photo-1548036328-c9fa89d128fa', 'photo-1491637639811-60e2756cc1c7', 'photo-1547949003-9792a18a2601', 'photo-1622560480605-d83c853bc5c3'],
  bottle: ['photo-1602143407151-7111542de6e8', 'photo-1523362628745-0c100150b504', 'photo-1610824352934-c10d87b700cc', 'photo-1592148062855-83d1a0b0e2c3'],
  socks: ['photo-1586350977771-b3b0abd50c82', 'photo-1582966772680-860e372bb558', 'photo-1562157873-818bc0726f68'],
  band: ['photo-1571019613454-1cb2f99b2d8b', 'photo-1517836357463-d25dfeac3438', 'photo-1591291621164-2c6367723315', 'photo-1584735935682-2f2b69dff9d2'],
  generic: ['photo-1445205170230-053b83016050', 'photo-1434389677669-e08b4cac3105', 'photo-1489987707025-afc232f7ea0f', 'photo-1517838277536-f5f99be501cd'],
};

const LINES = ['Velocity', 'AeroFlex', 'Pulse', 'Stride', 'Vegam Air', 'Turbo', 'FlexMotion', 'Core', 'Storm', 'Ignite', 'Zenith', 'Drift', 'Surge', 'Echo', 'Vertex', 'Nova'];

// Item definitions: [item name, sport category, image pool, min ₹, max ₹]
const SHOE_ITEMS = [
  ['Runner', 'running', 'shoes', 4999, 12999], ['Glide Racer', 'running', 'shoes', 5999, 14999],
  ['Trail Shoe', 'running', 'shoes', 5499, 11999], ['Court Sneaker', 'lifestyle', 'shoes', 4499, 9999],
  ['Retro Low', 'lifestyle', 'shoes', 4999, 10999], ['Knit Slip-On', 'lifestyle', 'shoes', 3999, 7999],
  ['Hoops Shoe', 'basketball', 'shoes', 6999, 15999], ['Court Mid', 'basketball', 'shoes', 5999, 12999],
  ['Gym Trainer', 'training', 'shoes', 4999, 10999], ['Studio Trainer', 'training', 'shoes', 4499, 9499],
];
const CLOTHING_ITEMS = {
  men: [
    ['Training Tee', 'training', 'tee', 999, 1999], ['Graphic Tee', 'lifestyle', 'tee', 899, 1799],
    ['Cloud Hoodie', 'lifestyle', 'hoodie', 2299, 4499], ['Zip Hoodie', 'training', 'hoodie', 1999, 3999],
    ['FlexRun Shorts', 'running', 'shorts', 1199, 2499], ['Training Shorts', 'training', 'shorts', 999, 2199],
    ['Track Pants', 'training', 'pants', 1599, 3299], ['Slim Joggers', 'lifestyle', 'pants', 1499, 2999],
    ['Storm Jacket', 'running', 'jacket', 2999, 5999], ['Sleeveless Tank', 'training', 'tee', 799, 1599],
    ['Polo Tee', 'lifestyle', 'tee', 1299, 2499], ['Crew Sweatshirt', 'lifestyle', 'hoodie', 1799, 3499],
  ],
  women: [
    ['Crop Tee', 'training', 'tee', 899, 1799], ['Training Tee', 'training', 'tee', 999, 1999],
    ['High-Rise Leggings', 'training', 'leggings', 1599, 3299], ['Running Leggings', 'running', 'leggings', 1799, 3499],
    ['Sports Bra', 'training', 'leggings', 1199, 2499], ['Racerback Tank', 'running', 'tee', 899, 1699],
    ['Cloud Hoodie', 'lifestyle', 'hoodie', 2199, 4299], ['Track Pants', 'training', 'pants', 1499, 3199],
    ['Running Shorts', 'running', 'shorts', 1099, 2299], ['Storm Jacket', 'running', 'jacket', 2899, 5799],
    ['Tennis Skort', 'training', 'shorts', 1399, 2699], ['Studio Sweatshirt', 'lifestyle', 'hoodie', 1699, 3399],
  ],
  kids: [
    ['Graphic Tee', 'lifestyle', 'kidsClothing', 699, 1299], ['Zip Hoodie', 'lifestyle', 'kidsClothing', 1299, 2499],
    ['Play Shorts', 'training', 'kidsClothing', 699, 1399], ['Track Pants', 'training', 'kidsClothing', 999, 1999],
    ['Rain Jacket', 'running', 'kidsClothing', 1499, 2999], ['Sports Set', 'training', 'kidsClothing', 1299, 2499],
    ['Hoodie', 'lifestyle', 'kidsClothing', 1199, 2299], ['Training Tee', 'training', 'kidsClothing', 649, 1199],
  ],
};
const ACCESSORY_ITEMS = [
  ['Sweat Wristbands (Pair)', 'training', 'band', 399, 799], ['Headband', 'running', 'band', 399, 899],
  ['Running Cap', 'running', 'cap', 699, 1499], ['Snapback Cap', 'lifestyle', 'cap', 799, 1599],
  ['Gym Duffle Bag', 'training', 'bag', 1499, 2499], ['Running Belt Bag', 'running', 'bag', 899, 1999],
  ['Backpack 20L', 'lifestyle', 'bag', 1499, 2499], ['Steel Bottle 1L', 'training', 'bottle', 899, 1799],
  ['Sipper Bottle 750ml', 'running', 'bottle', 599, 1299], ['Cushion Socks (3-Pack)', 'running', 'socks', 499, 999],
  ['Training Gloves', 'training', 'band', 699, 1499], ['Phone Armband', 'running', 'band', 599, 1299],
  ['Resistance Band Set', 'training', 'band', 799, 1799], ['Gym Towel', 'training', 'generic', 399, 899],
  ['Beanie', 'lifestyle', 'cap', 599, 1199], ['Jump Rope', 'training', 'band', 499, 1099],
];

const DESCRIPTIONS = {
  shoes: 'Responsive cushioning, breathable engineered upper and a grippy outsole — built for daily miles and hard sessions alike.',
  clothing: 'Sweat-wicking, four-way stretch fabric with an athletic fit that moves with you through every rep, run and rest day.',
  accessories: 'A small essential done right: durable materials, thoughtful details and the Vegam bolt finish.',
};

const usedNames = new Set(curated.map((p) => p.name));
let seq = curated.length;

function generatedProduct({ gender, type, item, index }) {
  const [itemName, category, pool, min, max] = item;
  const line = pick(LINES, index * 3 + gender.length + type.length);
  let name = `${line} ${itemName}`;
  if (usedNames.has(name)) name = `${line} ${itemName} ${pick(['Pro', 'Max', 'Lite', '2.0', 'Elite', 'Core'], index)}`;
  if (usedNames.has(name)) name = `${name} ${pick(COLOURS, index).split(' /')[0]}`;
  usedNames.add(name);
  const price = priceIn(min, max);
  const sizes = type === 'shoes'
    ? (gender === 'kids' ? KIDS_SHOE_SIZES : SHOE_SIZES)
    : type === 'clothing'
      ? (gender === 'kids' ? KIDS_CLOTHING_SIZES : CLOTHING_SIZES)
      : itemName.includes('Socks') ? ['UK 6-8', 'UK 9-11']
        : itemName.includes('Gloves') ? ['S', 'M', 'L'] : ONE_SIZE;
  seq += 1;
  return {
    _id: `p${seq}`,
    name,
    category,
    gender,
    type,
    price,
    mrp: Math.round((price * (1.2 + rand() * 0.25)) / 100) * 100 - 1,
    rating: Math.round((4.1 + rand() * 0.8) * 10) / 10,
    reviews: randInt(38, 1250),
    featured: index % 9 === 0,
    newArrival: index % 5 === 0,
    colour: pick(COLOURS, index * 5 + seq),
    sizes,
    image: img(pick(IMAGES[pool] || IMAGES.generic, index * 7 + seq)),
    description: `${name} for ${gender === 'kids' ? 'kids' : gender}. ${DESCRIPTIONS[type]}`,
  };
}

// Generated counts on top of the 30 curated products -> 200 total:
// shoes 80 (men 34 / women 30 / kids 16), clothing 80 (32/32/16),
// accessories 40 (16/16/8).
const GENERATED_PLAN = [
  ['men', 'shoes', 28], ['women', 'shoes', 24], ['kids', 'shoes', 14],
  ['men', 'clothing', 29], ['women', 'clothing', 29], ['kids', 'clothing', 13],
  ['men', 'accessories', 13], ['women', 'accessories', 13], ['kids', 'accessories', 7],
];

const generated = [];
for (const [gender, type, count] of GENERATED_PLAN) {
  const items = type === 'shoes' ? SHOE_ITEMS : type === 'clothing' ? CLOTHING_ITEMS[gender] : ACCESSORY_ITEMS;
  for (let i = 0; i < count; i += 1) {
    generated.push(generatedProduct({ gender, type, item: pick(items, i + gender.length), index: i + generated.length }));
  }
}

const products = [...curated, ...generated];

module.exports = products;
