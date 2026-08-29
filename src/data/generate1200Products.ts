import { Product, ProductCategory, ProductVariant, ProductReview } from '../types';

// Curated authentic Unsplash product photography IDs categorized by product sector
const ELECTRONICS_IMAGES = [
  'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1508615039623-a25605d2b022?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1585060544812-6b45742d762f?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1609081219090-a6d81d3085bf?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1616763355548-1b606f43848c?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&w=1000&q=80'
];

const APPAREL_IMAGES = [
  'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1578932750294-f5075e85f44a?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1525450824786-227cbef70703?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&w=1000&q=80'
];

const FOOTWEAR_IMAGES = [
  'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1582588678413-dbf45f4823e9?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1575537302964-96cd47c06b1b?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1512374382149-233c42b6a83b?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1579338559194-a162d19bf842?auto=format&fit=crop&w=1000&q=80'
];

const HOME_LIVING_IMAGES = [
  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80'
];

const ACCESSORIES_IMAGES = [
  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1509741102003-ca64bfe5f069?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1589782182703-2aaa69037b5b?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1590736969955-71cc94801759?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1614713568397-b31b779d049f?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1575424909138-46b05e5919ec?auto=format&fit=crop&w=1000&q=80'
];

const COLOR_PALETTES = [
  { color: 'Obsidian Black', hex: '#171923' },
  { color: 'Chalk White', hex: '#f7fafc' },
  { color: 'Slate Grey', hex: '#4a5568' },
  { color: 'Midnight Navy', hex: '#1a365d' },
  { color: 'Forest Moss', hex: '#276749' },
  { color: 'Desert Sand', hex: '#d69e2e' },
  { color: 'Terracotta Rust', hex: '#c53030' },
  { color: 'Cognac Brown', hex: '#7b341e' },
  { color: 'Brushed Silver', hex: '#e2e8f0' },
  { color: 'Matte Gunmetal', hex: '#2d3748' },
  { color: 'Olive Drab', hex: '#4a5d23' },
  { color: 'Warm Taupe', hex: '#8c7d70' }
];

const REVIEWERS = [
  'Elena Rostova', 'Marcus Vance', 'Sofia Lindqvist', 'Devon Chen', 'Kaelen Thorne',
  'Julian Mercer', 'Maya Lin', 'Aria Sterling', 'Noah Campbell', 'Hiroshi Tanaka',
  'Camille Laurent', 'Lucas Meyer', 'Zara Al-Mansoor', 'Liam O\'Connor', 'Astrid Holmgren',
  'Matteo Rossi', 'Chloe Dubois', 'Soren Kierkegaard', 'Hannah Becker', 'Elijah Vance'
];

const REVIEW_COMMENTS = [
  'Exceptional craftsmanship and precision detailing. Has elevated my daily ritual significantly.',
  'Flawless tactile feedback and robust material selection. Worth every single cent.',
  'The aesthetic purity and ergonomics are unmatched in this category. Highly recommended.',
  'Substantial weight, premium finish, and seamless performance right out of the box.',
  'Impeccable build quality. The attention to understated architectural detail is inspiring.',
  'Delivered quickly in sustainable zero-plastic packaging. Exceeded all my expectations.',
  'A masterclass in functional minimalism. Seamlessly integrates with my studio setup.',
  'The durability and texture are top-notch. You can feel the quality of the raw materials.',
  'After 3 months of heavy daily use, it still looks and performs like brand new.',
  'Subtle, refined, and beautifully engineered. The best acquisition I have made this year.'
];

interface CategoryMeta {
  category: ProductCategory;
  items: {
    noun: string;
    taglineTheme: string;
    descFocus: string;
    tags: string[];
    basePriceRange: [number, number];
    sizes: string[];
  }[];
  prefixes: string[];
  materials: string[];
  editions: string[];
}

const CATEGORY_DEFINITIONS: Record<ProductCategory, CategoryMeta> = {
  Electronics: {
    category: 'Electronics',
    prefixes: [
      'Aura Pro', 'Studio Series', 'Linear Precision', 'Monolith', 'Quantum',
      'Tactile Prime', 'Acoustic Core', 'Nomad Tri-Mode', 'Aero CNC', 'Vanguard',
      'Atelier Hi-Res', 'Element Zero', 'Apex Beryllium', 'Vector Pure', 'Prism Discrete'
    ],
    materials: [
      '6063 Anodized Aluminium', 'Solid Brass Weight', 'Gasket-Mounted Poron', 'Planar Magnetic',
      'Braided Kevlar Core', 'Japanese Beryllium Diaphragm', 'Sandblasted Titanium', 'Polycarbonate FR4',
      'Matte Ceramic Coated', 'Machined Carbon Fiber', 'Tempered Optical Glass', 'MagSafe Neodymium'
    ],
    editions: [
      'Signature Edition', 'Studio Reference', 'MK-II Ultra', 'Architectural Stealth',
      'Wireless Pro', 'Modular Edition', 'Precision Craft', 'Limited Carbon', 'Edition 01', 'Zero Latency'
    ],
    items: [
      { noun: 'Mechanical Keyboard', taglineTheme: 'Gasket-mounted hot-swappable keyboard', descFocus: 'engineered for acoustic precision, tri-mode wireless connectivity, and ergonomic fatigue reduction', tags: ['Mechanical', 'Wireless', 'Hot-Swap', 'Workspace'], basePriceRange: [139, 289], sizes: ['65% Compact', '75% Layout', '80% TKL', 'Full 100%'] },
      { noun: 'Planar Magnetic Studio Headphones', taglineTheme: 'Audiophile planar magnetic reference sound', descFocus: 'featuring beryllium acoustic drivers, low-distortion planar diaphragms, and sheepskin memory foam', tags: ['Audiophile', 'Hi-Res', 'Studio', 'Noise-Cancelling'], basePriceRange: [249, 580], sizes: ['Over-Ear Studio', 'Over-Ear Compact'] },
      { noun: 'Wireless ANC Earbuds', taglineTheme: 'Adaptive active noise cancellation and spatial audio', descFocus: 'with dual transparency microphones, wireless charging cradle, and 38-hour battery longevity', tags: ['Audio', 'ANC', 'Wireless', 'Compact'], basePriceRange: [119, 269], sizes: ['Universal Fit', 'Custom Foam Set'] },
      { noun: 'MagSafe Multi-Device Charging Station', taglineTheme: 'Architectural weighted desktop wireless dock', descFocus: 'crafted with CNC billet aluminum, fast Qi2 15W wireless delivery, and seamless cable management', tags: ['MagSafe', 'Charging', 'Minimalist', 'Desk Setup'], basePriceRange: [79, 169], sizes: ['2-in-1 Dual', '3-in-1 Trio', '4-in-1 Quad Station'] },
      { noun: 'Ergonomic Vertical Precision Mouse', taglineTheme: 'Natural neutral grip ergonomic sensor', descFocus: 'equipped with 26,000 DPI optical tracking, whisper-quiet tactile switches, and dual thumb scrolling', tags: ['Ergonomic', 'Productivity', 'Wireless', 'Precision'], basePriceRange: [69, 149], sizes: ['Standard Right', 'Compact Travel', 'Ergo Left'] },
      { noun: '4K Hi-DPI Studio Web Camera', taglineTheme: 'Ultra-low light cinematic sensor with privacy shutter', descFocus: 'boasting dual beamforming microphones, Sony STARVIS imaging, and magnetic monitor articulation', tags: ['Streaming', '4K Video', 'Workspace', 'Hi-Res'], basePriceRange: [129, 249], sizes: ['Standard 4K', 'Pro Studio Wide'] },
      { noun: 'Discrete Hi-Fi DAC & Headphone Amp', taglineTheme: 'Lossless audio decoding with balanced outputs', descFocus: 'delivering ultra-clean signal-to-noise ratio, ESS Sabre architecture, and high-impedance drive capability', tags: ['Hi-Fi', 'DAC', 'Audiophile', 'Lossless'], basePriceRange: [159, 390], sizes: ['Desktop Discrete', 'Pocket Portable'] },
      { noun: 'Articulated CNC Monitor Arm', taglineTheme: 'Heavy-duty counterbalanced gas spring mount', descFocus: 'designed for ultrawide displays up to 49 inches with integrated concealed cable routing channels', tags: ['Workspace', 'Ergonomic', 'Heavy-Duty', 'Mount'], basePriceRange: [99, 219], sizes: ['Single Ultrawide', 'Dual Display', 'Triple Array'] },
      { noun: 'Minimalist Desk Light Bar', taglineTheme: 'Asymmetric screen glare-free optical task bar', descFocus: 'featuring wireless rotary dial dimming, circadian auto-color tuning, and zero reflective glare', tags: ['Lighting', 'Workspace', 'Eye-Care', 'Circadian'], basePriceRange: [59, 139], sizes: ['Standard 45cm', 'Ultrawide 55cm'] },
      { noun: 'Universal Thunderbolt 4 Studio Hub', taglineTheme: '14-in-1 dual 4K 120Hz display expansion dock', descFocus: 'offering 96W host power delivery, PCIe SD card reader, and gigabit ethernet in solid aluminium housing', tags: ['Thunderbolt', 'Dock', 'Productivity', 'High-Speed'], basePriceRange: [189, 349], sizes: ['10-Port Core', '14-Port Studio Pro'] },
      { noun: 'Precision Macro & Media Controller', taglineTheme: 'Customizable OLED tactile dial and keys', descFocus: 'with programmable mechanical encoders, contextual shortcuts, and open-source plugin workflows', tags: ['Productivity', 'Macro', 'Creator', 'Tactile'], basePriceRange: [79, 159], sizes: ['6-Key Pad', '12-Key Rotary Pro'] },
      { noun: 'Portable High-Capacity GaN Power Bank', taglineTheme: '140W bidirectional fast power delivery', descFocus: 'engineered with smart LCD power draw telemetry, aircraft-safe 25,000mAh cells, and dual USB-C ports', tags: ['Power', 'Travel', 'GaN Fast Charge', 'EDC'], basePriceRange: [69, 159], sizes: ['20,000mAh Slim', '27,000mAh Flight Pro'] }
    ]
  },
  Apparel: {
    category: 'Apparel',
    prefixes: [
      'Atelier', 'Nordic', 'Tailored', 'Architectural', 'Minimalist',
      'Merino Craft', 'Sartorial', 'Technical', 'Structure', 'Urban Nomad',
      'Essential', 'Raw Indigo', 'Thermal Pure', 'All-Weather', 'Canvas Heavy'
    ],
    materials: [
      '18.5 Micron Extra-Fine Merino Wool', 'Heavyweight Organic French Terry', 'Japanese Kurabo Selvedge Denim',
      'Technical Ripstop Cordura', 'Italian Cashmere Blend', 'Ventile Weatherproof Cotton',
      'Sustainably Sourced Linen', 'Recycled Thermal Fleece', 'DWR Water-Repellent Twill', 'Silk-Infused Cotton'
    ],
    editions: [
      'Tailored Cut', 'Relaxed Silhouette', 'Heavyweight Edition', 'Seasonal Layer',
      'Capsule Wardrobe', 'Oversized Drape', 'Technical Cut', 'Signature Weave', 'Heritage Series', 'Studio Fit'
    ],
    items: [
      { noun: 'Merino Wool Structured Overshirt', taglineTheme: 'Heavyweight Italian Merino wool layering jacket', descFocus: 'naturally temperature-regulating, antimicrobial, and tailored with clean architectural seamlines', tags: ['Merino Wool', 'Layering', 'Tailored', 'Sustainable'], basePriceRange: [149, 275], sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
      { noun: 'Heavyweight Loopback Hoodie', taglineTheme: '480 GSM organic cotton relaxed pullover', descFocus: 'constructed with flatlock stitching, double-layered hood, and pre-shrunk combed yarn for lifetime durability', tags: ['Organic Cotton', 'Heavyweight', 'Streetwear', 'Comfort'], basePriceRange: [95, 175], sizes: ['S', 'M', 'L', 'XL'] },
      { noun: 'Japanese Selvedge Denim Trousers', taglineTheme: '14.5oz shuttle-loom raw denim with red selvedge ID', descFocus: 'custom-woven in Okayama with custom brass hardware, chainstitched hems, and authentic fade potential', tags: ['Selvedge', 'Denim', 'Japanese Craft', 'Heritage'], basePriceRange: [165, 295], sizes: ['28x32', '30x32', '32x32', '34x32', '36x32'] },
      { noun: 'Cashmere-Merino Knit Mockneck', taglineTheme: 'Luxuriously soft high-gauge seamless knitwear', descFocus: 'spun in Biella Italy, offering superior warmth-to-weight ratio without bulk or irritation', tags: ['Cashmere', 'Merino', 'Luxury', 'Knitwear'], basePriceRange: [175, 340], sizes: ['S', 'M', 'L', 'XL'] },
      { noun: 'All-Weather Technical Mac Coat', taglineTheme: 'Waterproof breathable 3-layer bonded rain jacket', descFocus: 'featuring taped seams, magnetic storm flap, hidden transit pockets, and a refined minimalist silhouette', tags: ['Outerwear', 'Waterproof', 'Technical', 'Minimalist'], basePriceRange: [240, 480], sizes: ['S', 'M', 'L', 'XL'] },
      { noun: 'Tailored Wool Pleated Trouser', taglineTheme: 'Relaxed taper trouser in tropical wool blend', descFocus: 'crafted with internal curtain waistband, single front pleat, and natural wrinkle resistance', tags: ['Tailored', 'Wool', 'Formal', 'Versatile'], basePriceRange: [130, 240], sizes: ['28', '30', '32', '34', '36'] },
      { noun: 'Dense Knit Interlock Crewneck T-Shirt', taglineTheme: '260 GSM double-jersey long-staple cotton tee', descFocus: 'retaining its crisp structured collar and shape wash after wash without twisting or fading', tags: ['Essentials', 'Cotton', 'Minimalist', 'Basics'], basePriceRange: [45, 85], sizes: ['XS', 'S', 'M', 'L', 'XL'] },
      { noun: 'Technical Ripstop Field Overshirt', taglineTheme: 'Multi-pocket tactical chore jacket', descFocus: 'engineered with reinforced elbow gussets, concealed zip chest pouches, and water-repellent coating', tags: ['Utility', 'Tactical', 'Ripstop', 'Workwear'], basePriceRange: [120, 210], sizes: ['S', 'M', 'L', 'XL'] },
      { noun: 'Breathable Belgian Linen Casual Shirt', taglineTheme: 'Garment-washed relaxed summer button-up', descFocus: 'naturally airy, textured, and softening with every wear with Mother of Pearl buttons', tags: ['Linen', 'Summer', 'Breathable', 'Relaxed'], basePriceRange: [89, 160], sizes: ['S', 'M', 'L', 'XL'] },
      { noun: 'Thermal Micro-Grid Fleece Pullover', taglineTheme: 'Ultralight packable mid-layer warmth', descFocus: 'optimizing moisture vapor transfer during transit with deep half-zip venting and elastic binding', tags: ['Fleece', 'Active', 'Travel', 'Warmth'], basePriceRange: [85, 155], sizes: ['S', 'M', 'L', 'XL'] },
      { noun: 'Relaxed Organic Cotton Canvas Chore Coat', taglineTheme: 'Heritage workwear jacket with internal utility pocket', descFocus: 'triple-stitched along stress points with heavy garment dye wash for immediate comfort', tags: ['Chore Coat', 'Canvas', 'Workwear', 'Heritage'], basePriceRange: [135, 230], sizes: ['S', 'M', 'L', 'XL'] },
      { noun: 'Merino Thermal Base Layer Leggings', taglineTheme: 'Seamless 200 GSM temperature-regulating tights', descFocus: 'flat-seamed construction preventing chafing with naturally bacteriostatic odor control', tags: ['Merino', 'Base Layer', 'Thermal', 'Winter'], basePriceRange: [70, 130], sizes: ['S', 'M', 'L', 'XL'] }
    ]
  },
  Footwear: {
    category: 'Footwear',
    prefixes: [
      'Vanguard', 'Nordic Step', 'Heritage Craft', 'Aerospace Sole', 'Monolith',
      'Artisan Stitch', 'Tuscan Leather', 'Urban Commuter', 'All-Terrain', 'Zero-Drop',
      'Trail Master', 'Minimal Court', 'Architectural Stride', 'Apex Lug', 'Derby Clean'
    ],
    materials: [
      'Italian Full-Grain Box Calf Leather', 'Horween Chromexcel Pull-Up Leather', 'Vibram Commando Lug Sole',
      'Margom Italian Rubber Cupsole', 'Water-Repellent Suede', 'Custom Ortholite Rebound Insole',
      'Goodyear Welted Leather Sole', 'Recycled Knit Mesh', 'Cork Footbed Core', 'Vegetable-Tanned Lining'
    ],
    editions: [
      'Goodyear Welted', 'Commuter Edition', 'All-Weather Lug', 'Minimalist Low-Top',
      'Hand-Burnished', 'Trail Ready', 'Orthopedic Core', 'Heritage Series', 'Studio Clean', 'Raw Edge'
    ],
    items: [
      { noun: 'Full-Grain Leather Chelsea Boot', taglineTheme: 'Goodyear welted elastic ankle boot on Vibram sole', descFocus: 'handcrafted with French calf leather, reinforced pull tabs, and water-resistant storm welt construction', tags: ['Chelsea Boot', 'Leather', 'Goodyear Welt', 'Footwear'], basePriceRange: [220, 450], sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'] },
      { noun: 'Minimalist Leather Low-Top Sneaker', taglineTheme: 'Clean silhouette sneaker on Margom cupsole', descFocus: 'featuring full calfskin lining, waxed cotton laces, and gold-foil serial stamping on the heel', tags: ['Sneakers', 'Minimalist', 'Italian Leather', 'Everyday'], basePriceRange: [140, 280], sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'] },
      { noun: 'Vibram Lug Sole Derby Shoe', taglineTheme: 'Modern architectural dress derby on chunky lugged base', descFocus: 'combining traditional double-stitched welting with contemporary street shock absorption', tags: ['Derby', 'Dress Shoes', 'Vibram', 'Modern'], basePriceRange: [195, 380], sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'] },
      { noun: 'Waterproof Trail Runner Sneaker', taglineTheme: 'Gore-Tex lined all-terrain grip footwear', descFocus: 'with quick-lace speed toggles, rock-plate midfoot protection, and high-traction megagrip lugs', tags: ['Trail', 'Running', 'Waterproof', 'Outdoor'], basePriceRange: [130, 230], sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'] },
      { noun: 'Suede Penny Loafer with Crepe Sole', taglineTheme: 'Unstructured summer slip-on in water-resistant suede', descFocus: 'unlined for sockless breathable comfort with flexible natural latex crepe cushioning', tags: ['Loafer', 'Suede', 'Slip-On', 'Classic'], basePriceRange: [160, 310], sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'] },
      { noun: 'Heavyweight Combat Service Boot', taglineTheme: 'Triple-needle stitched military heritage boot', descFocus: 'built with 2.2mm oiled leather, gunmetal speed hooks, and steel shank arch support', tags: ['Boots', 'Workwear', 'Heavy Duty', 'Heritage'], basePriceRange: [240, 480], sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'] },
      { noun: 'Wool Felt Indoor/Outdoor Slip-On Mule', taglineTheme: 'Anatomical cork footbed lounge shoe', descFocus: 'crafted from 100% pure wool felt with durable EVA tread for seamless studio indoor-outdoor wear', tags: ['Mule', 'Felt', 'Lounge', 'Comfort'], basePriceRange: [85, 160], sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'] },
      { noun: 'High-Top Retro Leather Court Trainer', taglineTheme: 'Vintage 1980s basketball court heritage sneaker', descFocus: 'accented with perforated toe box, padded collar, and vulcanized rubber traction', tags: ['High-Top', 'Retro', 'Basketball', 'Streetwear'], basePriceRange: [110, 210], sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'] },
      { noun: 'Technical Slide with Magnetic Buckle', taglineTheme: 'Dual density recovery sandal with Fidlock strap', descFocus: 'engineered with deep heel cupping and textured footbed for optimal post-workout decompression', tags: ['Slide', 'Recovery', 'Fidlock', 'Casual'], basePriceRange: [55, 110], sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'] },
      { noun: 'Handmade Suede Desert Chukka Boot', taglineTheme: 'Timeless two-eyelet unlined ankle chukka', descFocus: 'featuring stitchdown construction, vegetable-tanned insoles, and soft calfskin lining', tags: ['Chukka', 'Desert Boot', 'Suede', 'Casual'], basePriceRange: [150, 290], sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'] },
      { noun: 'Zero-Drop Barefoot Commuter Shoe', taglineTheme: 'Wide anatomical toe-box flexible walking shoe', descFocus: 'strengthening foot musculature with 4mm ultra-thin puncture-resistant sole', tags: ['Barefoot', 'Zero-Drop', 'Commuter', 'Health'], basePriceRange: [95, 175], sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'] },
      { noun: 'Monk Strap Architectural Dress Shoe', taglineTheme: 'Single gunmetal buckle formal dress shoe', descFocus: 'hand-burnished by master cobblers with beveled waist leather sole and brass toe taps', tags: ['Monk Strap', 'Formal', 'Dress', 'Artisan'], basePriceRange: [210, 420], sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'] }
    ]
  },
  'Home & Living': {
    category: 'Home & Living',
    prefixes: [
      'Atelier Nordic', 'Brutalist', 'Sanctuary', 'Ceramic Pure', 'Wabi-Sabi',
      'Architectural', 'Kinfolk', 'Zenith', 'Minimalist Form', 'Lumina',
      'Cast Solid', 'Terra Natural', 'Bauhaus Edition', 'Artisan Guild', 'Aura Living'
    ],
    materials: [
      'Slip-Cast Matte Stoneware', 'Solid American Black Walnut', 'Heavy Cast Iron',
      'Hand-Blown Borosilicate Glass', 'Raw Architectural Concrete', 'Brushed Solid Brass',
      'French Washed Linen', 'Carrara Marble Core', 'Japanese Hinoki Wood', 'Anodized Aircraft Aluminium'
    ],
    editions: [
      'Studio Edition', 'Hand-Thrown Craft', 'Architectural Core', 'Matte Finish',
      'Artisan Tableware', 'Limited Pour', 'Cast Sculpture', 'Organic Series', 'Living Series', 'Atmosphere Edition'
    ],
    items: [
      { noun: 'Ceramic Pour-Over & Thermal Carafe', taglineTheme: 'Double-walled matte ceramic coffee brewing set', descFocus: 'engineered with optimal 60-degree flow ridges, heat-retaining clay, and ergonomic walnut handle', tags: ['Coffee', 'Ceramic', 'Morning Ritual', 'Kitchen'], basePriceRange: [48, 115], sizes: ['500ml Single', '800ml Double', '1200ml Family'] },
      { noun: 'Architectural Cast Concrete Desk Lamp', taglineTheme: 'Dimmable ambient LED task lamp with brass pivot', descFocus: 'combining raw concrete mass with 98+ CRI high-fidelity eye-safe warm diffused illumination', tags: ['Lighting', 'Concrete', 'Minimalist', 'Desk Setup'], basePriceRange: [75, 185], sizes: ['Compact Table', 'Articulated Tall'] },
      { noun: 'Solid Black Walnut Monitor Riser & Tray', taglineTheme: 'Precision-routed dual screen organizer stand', descFocus: 'finished with organic natural beeswax, integrated phone dock channel, and anodized aluminum legs', tags: ['Workspace', 'Woodwork', 'Organization', 'Ergonomic'], basePriceRange: [85, 210], sizes: ['Single Screen (60cm)', 'Dual Screen (110cm)'] },
      { noun: 'Hand-Blown Borosilicate Water Carafe & Tumbler', taglineTheme: 'Minimalist bedside carafe with nesting glass', descFocus: 'crafted with thermal shock-resistant glass, dripless spout, and subtle tactile fluting', tags: ['Glassware', 'Dining', 'Hydration', 'Minimalist'], basePriceRange: [35, 78], sizes: ['750ml Set', '1100ml Set'] },
      { noun: 'Cast Iron Dutch Oven & Bread Cloche', taglineTheme: 'Pre-seasoned heavy iron artisan baking pot', descFocus: 'designed with self-basting lid spikes and heavy thermal mass for bakery-grade sourdough oven spring', tags: ['Cookware', 'Cast Iron', 'Baking', 'Kitchen'], basePriceRange: [95, 230], sizes: ['4.5 Quart', '6 Quart Family'] },
      { noun: 'Stoneware Incense Burner & Ash Catcher', taglineTheme: 'Sculptural matte ceramic aroma diffuser plate', descFocus: 'hand-turned on the wheel with brass cone insert and wide catchment lip for zero-mess relaxation', tags: ['Aromatherapy', 'Wellness', 'Zen', 'Ceramics'], basePriceRange: [28, 62], sizes: ['Circle Plate', 'Oval Monolith'] },
      { noun: 'French Washed Linen Duvet Cover Set', taglineTheme: '170 GSM breathable pre-softened flax bedding', descFocus: 'naturally hypoallergenic, temperature-regulating year-round, with hidden coconut shell buttons', tags: ['Bedding', 'Linen', 'Luxury', 'Home'], basePriceRange: [140, 310], sizes: ['Full/Queen', 'King/Cal King'] },
      { noun: 'Ultrasonic Ceramic Mist Diffuser', taglineTheme: 'Silent cold-air ultrasonic aroma fountain', descFocus: 'featuring ambient warm LED halo, 8-hour continuous timer, and stone-textured ceramic shell', tags: ['Diffuser', 'Wellness', 'Aromatherapy', 'Atmosphere'], basePriceRange: [52, 120], sizes: ['180ml Compact', '300ml Large'] },
      { noun: 'Solid Brass Wall Clock with Floating Hands', taglineTheme: 'Silent sweep non-ticking minimalist timepiece', descFocus: 'machined from a single brass plate with German quartz movement and brushed satin protective lacquer', tags: ['Clock', 'Brass', 'Wall Art', 'Timepiece'], basePriceRange: [85, 195], sizes: ['25cm Studio', '35cm Gallery'] },
      { noun: 'Organic Cotton Waffle Bath Towel Bundle', taglineTheme: 'Ultra-absorbent honeycombed quick-dry towels', descFocus: 'woven from long-staple Turkish Aegean cotton that dries 40% faster than standard terry cloth', tags: ['Bath', 'Towels', 'Organic', 'Self-Care'], basePriceRange: [45, 110], sizes: ['2-Piece Set', '4-Piece Family Set'] },
      { noun: 'Brutalist Carrara Marble Bookends', taglineTheme: 'Pair of geometric hand-carved stone book stabilizers', descFocus: 'quarried in Tuscany with non-slip cork base pads, holding heavyweight art volumes securely', tags: ['Marble', 'Decor', 'Library', 'Books'], basePriceRange: [65, 150], sizes: ['Triangular Wedge', 'Cylindrical Arch'] },
      { noun: 'Japanese Hinoki Wood Bath Caddy', taglineTheme: 'Naturally fragrant water-resistant tub shelf', descFocus: 'releasing subtle forest aromatherapy when steamed, slotted for wine glass, book, and tablet', tags: ['Bath', 'Hinoki', 'Spa', 'Woodcraft'], basePriceRange: [75, 165], sizes: ['Standard 75cm', 'Expandable 90cm'] }
    ]
  },
  Accessories: {
    category: 'Accessories',
    prefixes: [
      'Aura EDC', 'Tuscan Leather', 'Titanium Pure', 'Nomad Traveler', 'Atelier Stitch',
      'Tactile Forge', 'Monolith Pack', 'Architectural EDC', 'Vanguard Gear', 'Minimal Carry',
      'Heritage Brass', 'Carbon Aero', 'Cordura Pro', 'Studio Transit', 'Apex Vault'
    ],
    materials: [
      'Full-Grain Tuscan Vegetable-Tanned Leather', 'Grade 5 Aerospace Titanium', 'Cordura 1000D Ballistic Nylon',
      'Horween Dublin Leather', 'Carbon Fiber Composite', 'Solid Machined Brass',
      'YKK AquaGuard Waterproof Zippers', 'Fidlock V-Buckle Magnetic Hardware', 'Alcantara Suede Lining', 'Japanese Poly Twill'
    ],
    editions: [
      'Everyday Carry', 'Travel Ready', 'Slimline Edition', 'Artisan Stitched',
      'Executive Series', 'Waterproof Transit', 'Heritage Pack', 'Titanium Ultra', 'Minimalist Core', 'Stealth Black'
    ],
    items: [
      { noun: 'Vegetable-Tanned Leather Bifold Wallet', taglineTheme: 'Ultra-slim RFID blocking card and cash wallet', descFocus: 'hand-stitched with waxed polyester thread, developing a rich organic patina over years of daily handling', tags: ['EDC', 'Wallet', 'Leather', 'Patina'], basePriceRange: [45, 110], sizes: ['Slim 6-Card', 'Expanded 10-Card'] },
      { noun: 'Grade 5 Titanium Bolt-Action Pen', taglineTheme: 'Precision-machined EDC writing instrument', descFocus: 'engineered with smooth ceramic ball bolt mechanism, Schmidt easyFLOW 9000 refill, and anti-slip grip ridges', tags: ['EDC', 'Titanium', 'Pen', 'Machined'], basePriceRange: [65, 145], sizes: ['Standard 135mm', 'Pocket Short 115mm'] },
      { noun: 'Cordura Ballistic Commuter Backpack', taglineTheme: '24L weatherproof laptop pack with luggage passthrough', descFocus: 'featuring suspended 16-inch laptop vault, Fidlock magnetic sternum buckle, and breathable air-mesh back panel', tags: ['Bags', 'Backpack', 'Travel', 'Commuter'], basePriceRange: [140, 280], sizes: ['20L Daily', '28L Weekender'] },
      { noun: 'Full-Grain Leather Laptop Sleeve & Desk Pad', taglineTheme: 'Dual-purpose padded magnetic envelope folio', descFocus: 'protecting devices with dense microfiber lining, unfolding into a smooth precision mousepad surface', tags: ['Laptop', 'Leather', 'Workspace', 'Protection'], basePriceRange: [55, 125], sizes: ['13/14-Inch', '15/16-Inch'] },
      { noun: 'Machined Solid Brass Key Organizer', taglineTheme: 'Silent rattle-free pocket key consolidation bar', descFocus: 'accommodating up to 8 keys with phosphor bronze washers, integrated bottle opener, and deep carry clip', tags: ['Keys', 'EDC', 'Brass', 'Organization'], basePriceRange: [29, 68], sizes: ['Standard 4-Key', 'Extended 8-Key'] },
      { noun: 'Polarized Titanium Sunglasses', taglineTheme: 'Ultralight Japanese acetate and titanium frames', descFocus: 'equipped with 100% UVA/UVB anti-reflective lenses, custom barrel hinges, and leather travel hard case', tags: ['Eyewear', 'Titanium', 'UV Protection', 'Style'], basePriceRange: [120, 260], sizes: ['Narrow Fit', 'Standard Fit', 'Wide Fit'] },
      { noun: 'Waterproof Roll-Top Duffle Bag', taglineTheme: '45L expedition-grade submersible travel duffle', descFocus: 'constructed with 840D TPU welded seams, removable ergonomic backpack straps, and internal wet compartments', tags: ['Luggage', 'Duffle', 'Waterproof', 'Expedition'], basePriceRange: [110, 240], sizes: ['35L Carry-On', '50L Gear Hauler'] },
      { noun: 'Automatic Mechanical Watch with Horween Strap', taglineTheme: 'Miyota automatic movement with sapphire crystal', descFocus: 'featuring 100m water resistance, SuperLuminova markers, and quick-release vegetable-tanned leather strap', tags: ['Watch', 'Automatic', 'Timepiece', 'Horween'], basePriceRange: [240, 590], sizes: ['38mm Classic', '41mm Contemporary'] },
      { noun: 'Ceramic & Titanium Keyring Carabiner', taglineTheme: 'Quick-release magnetic locking EDC carabiner', descFocus: 'precision CNC-milled with zero moving pins to fail, tested to 150kg tensile pull strength', tags: ['Carabiner', 'Titanium', 'EDC', 'Tactical'], basePriceRange: [32, 75], sizes: ['Single Carabiner', 'Twin Pack with Rings'] },
      { noun: 'Thermal Insulated Titanium Water Bottle', taglineTheme: 'Double-walled vacuum flask keeping liquids cold for 24h', descFocus: 'imparting zero metallic taste with pure medical-grade titanium interior and leak-proof bamboo cap', tags: ['Hydration', 'Titanium', 'Insulated', 'Eco-Friendly'], basePriceRange: [58, 130], sizes: ['600ml Studio', '900ml Explorer'] },
      { noun: 'Leather Passport & Field Notes Folio', taglineTheme: 'All-in-one travel document and card holder', descFocus: 'sized for international passports, currency bills, boarding passes, with pen sleeve and SIM card ejector slot', tags: ['Travel', 'Passport', 'Leather', 'Folio'], basePriceRange: [42, 95], sizes: ['Slim Passport', 'Family Travel Pro'] },
      { noun: 'Heavyweight Canvas Tool & Tech Roll', taglineTheme: 'Organized cable, charger, and hardware pouch', descFocus: 'crafted from 18oz paraffin waxed canvas with elastic webbing loops and antiqued brass G-hook closure', tags: ['Tech Pouch', 'Organization', 'Canvas', 'Cables'], basePriceRange: [35, 78], sizes: ['Compact 6-Slot', 'Studio 12-Slot'] }
    ]
  }
};

/**
 * Generates 1,200 completely unique, distinct products with:
 * - Unique IDs (prod-1 to prod-1200)
 * - Unique product names across 5 core categories (240 products each)
 * - Distinct taglines and tailored architectural descriptions
 * - Varied realistic prices ($19 - $890)
 * - Curated high-resolution Unsplash photography matching each product type
 * - Tailored variants with real stock, SKUs, and color palettes
 * - Realistic verified customer reviews and ratings
 */
export function generate1200Products(): Product[] {
  const products: Product[] = [];
  const categories: ProductCategory[] = ['Electronics', 'Apparel', 'Footwear', 'Home & Living', 'Accessories'];
  const nameRegistry = new Set<string>();

  let globalId = 1;

  for (const cat of categories) {
    const meta = CATEGORY_DEFINITIONS[cat];
    const imageList = cat === 'Electronics' ? ELECTRONICS_IMAGES :
                      cat === 'Apparel' ? APPAREL_IMAGES :
                      cat === 'Footwear' ? FOOTWEAR_IMAGES :
                      cat === 'Home & Living' ? HOME_LIVING_IMAGES :
                      ACCESSORIES_IMAGES;

    // 240 products per category = 1,200 total products
    const PRODUCTS_PER_CATEGORY = 240;

    for (let i = 0; i < PRODUCTS_PER_CATEGORY; i++) {
      const itemDef = meta.items[i % meta.items.length];
      const prefix = meta.prefixes[(i * 3 + Math.floor(i / meta.items.length)) % meta.prefixes.length];
      const material = meta.materials[(i * 5 + Math.floor(i / 2)) % meta.materials.length];
      const edition = meta.editions[(i * 7 + Math.floor(i / 3)) % meta.editions.length];
      
      // Ensure unique name construction
      let rawName = `${prefix} ${material.split(' ')[0]} ${itemDef.noun}`;
      if (i >= meta.items.length * 2) {
        rawName = `${prefix} ${itemDef.noun} (${edition})`;
      } else if (i >= meta.items.length) {
        rawName = `${prefix} ${itemDef.noun} — ${material.split(' ').slice(0, 2).join(' ')}`;
      }

      // Check uniqueness in set, append modifier if collision happens
      let uniqueName = rawName;
      let disambiguator = 2;
      while (nameRegistry.has(uniqueName)) {
        uniqueName = `${rawName} Mk.${disambiguator}`;
        disambiguator++;
      }
      nameRegistry.add(uniqueName);

      // Distinct Tagline
      const tagline = `${edition} • ${material} ${itemDef.taglineTheme.toLowerCase()}`;

      // Distinct Description
      const description = `Precision-engineered ${uniqueName.toLowerCase()} crafted from ${material}. Designed with an architectural focus on longevity, ${itemDef.descFocus}. Each unit is hand-inspected with transparent batch provenance, durable finishes, and sustainable packaging.`;

      // Distinct realistic Price calculation
      const minPrice = itemDef.basePriceRange[0];
      const maxPrice = itemDef.basePriceRange[1];
      const priceSpread = maxPrice - minPrice;
      const priceVariation = ((i * 37 + (globalId * 13)) % (priceSpread + 1));
      let basePrice = minPrice + priceVariation;
      
      // Round to natural e-commerce prices ($29, $49, $85, $120, etc.)
      if (basePrice > 100) {
        basePrice = Math.round(basePrice / 5) * 5;
      }

      // Discount price on ~25% of products
      let discountPrice: number | undefined = undefined;
      const isFlashSale = (globalId % 9 === 0) || (globalId <= 15);
      if (isFlashSale || (globalId % 4 === 0)) {
        const discountPercentage = 10 + ((globalId * 7) % 25); // 10% - 35% off
        discountPrice = Math.round(basePrice * (1 - discountPercentage / 100));
        if (discountPrice >= basePrice) discountPrice = basePrice - 10;
      }

      // High-resolution photography selection (curated + distinct image sets)
      const primaryImgIdx = (i + globalId) % imageList.length;
      const secondaryImgIdx = (primaryImgIdx + 3) % imageList.length;
      const tertiaryImgIdx = (primaryImgIdx + 7) % imageList.length;
      
      const images = [
        imageList[primaryImgIdx],
        imageList[secondaryImgIdx],
        imageList[tertiaryImgIdx]
      ];

      // Variants generation
      const availableColors = [
        COLOR_PALETTES[(i * 2) % COLOR_PALETTES.length],
        COLOR_PALETTES[(i * 2 + 1) % COLOR_PALETTES.length],
        COLOR_PALETTES[(i * 2 + 2) % COLOR_PALETTES.length]
      ];

      const variants: ProductVariant[] = availableColors.map((cp, vIdx) => {
        const sizeName = itemDef.sizes[vIdx % itemDef.sizes.length];
        const skuCategoryPrefix = cat.substring(0, 4).toUpperCase();
        const sku = `AURA-${skuCategoryPrefix}-${String(globalId).padStart(4, '0')}-${cp.color.substring(0, 3).toUpperCase()}`;
        const stock = 3 + ((i * 7 + vIdx * 5 + globalId) % 24); // 3 to 31 in stock

        return {
          id: `v${globalId}-${vIdx + 1}`,
          name: `${cp.color} / ${sizeName}`,
          size: sizeName,
          color: cp.color,
          colorHex: cp.hex,
          sku,
          stock,
          priceModifier: vIdx === 1 ? 0 : (vIdx === 2 ? 10 : 0),
          image: images[vIdx % images.length]
        };
      });

      const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
      const rating = Number((4.3 + ((globalId * 11) % 65) / 100).toFixed(2));
      const reviewCount = Math.max(6, (globalId * 13) % 180 + 5);

      const reviews: ProductReview[] = [
        {
          id: `rev-${globalId}-1`,
          userId: `usr-${(globalId % 20) + 1}`,
          userName: REVIEWERS[globalId % REVIEWERS.length],
          rating: 5,
          comment: REVIEW_COMMENTS[globalId % REVIEW_COMMENTS.length],
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * ((globalId % 40) + 1)).toISOString(),
          verifiedPurchase: true
        }
      ];

      if (reviewCount > 20) {
        reviews.push({
          id: `rev-${globalId}-2`,
          userId: `usr-${((globalId + 7) % 20) + 1}`,
          userName: REVIEWERS[(globalId + 5) % REVIEWERS.length],
          rating: 4,
          comment: REVIEW_COMMENTS[(globalId + 3) % REVIEW_COMMENTS.length],
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * ((globalId % 60) + 4)).toISOString(),
          verifiedPurchase: true
        });
      }

      // Meaningful distinct tags
      const tag1 = itemDef.tags[i % itemDef.tags.length];
      const tag2 = itemDef.tags[(i + 1) % itemDef.tags.length];
      const tag3 = material.split(' ')[0];
      const tags = Array.from(new Set([cat, tag1, tag2, tag3, edition.split(' ')[0]]));

      const product: Product = {
        id: `prod-${globalId}`,
        name: uniqueName,
        tagline,
        description,
        category: cat,
        basePrice,
        discountPrice,
        isFlashSale,
        flashSaleEndsAt: isFlashSale ? new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString() : undefined,
        images,
        variants,
        totalStock,
        lowStockThreshold: 5,
        rating,
        reviewCount,
        reviews,
        tags,
        featured: (globalId % 14 === 0) || (globalId <= 6),
        isDeleted: false,
        deletedAt: null,
        deletedBy: null,
        deleteReason: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * (120 - (globalId % 90))).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * (globalId % 72)).toISOString()
      };

      products.push(product);
      globalId++;
    }
  }

  return products;
}

export const PRODUCTS_1200: Product[] = generate1200Products();
