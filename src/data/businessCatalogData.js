/**
 * Comprehensive Multi-Tier Business Ideas Database for Tamil Nadu
 * Supports all 38 districts with realistic cost structures, equipment lists,
 * working capital requirements, own contribution, required loans, and eligible schemes.
 * 
 * Every tier contains:
 * - name, category, description, scale ('micro' | 'small' | 'medium' | 'growth')
 * - totalCost, equipmentCost, workingCapital, minOwnContributionPct
 * - estimatedMonthlyExpenses: { rawMaterial, rentUtilities, labor, other }
 * - estimatedMonthlyRevenueMin, estimatedMonthlyRevenueMax
 * - risks: string[]
 * - requiredSkills: string[]
 * - requiredPermissions: string[]
 * - applicableSchemes: string[]
 * - suitableDistricts: 'all' | string[]
 */

export const BUSINESS_CATALOG = [
  // ==========================================
  // LEVEL A: MICRO / LOW INVESTMENT (₹25,000 – ₹1,50,000)
  // Accessible with ₹50,000 own capital or small Mudra Shishu loan
  // ==========================================
  {
    id: "micro-moringa-powder",
    name: "Organic Moringa Leaf Powder & Herbal Pouch Packaging",
    sector: "Food Processing",
    tier: "tierA",
    tierLabel: "Small / Micro Investment",
    description: "Shade-drying and micro-pulverizing fresh drumstick leaves into high-grade nutritional powder, sealed in food-grade kraft zip pouches for local retailers and direct herbal buyers.",
    totalCost: 50000,
    equipmentCost: 28000, // Small pulverizer + heat sealer + weighing scale
    workingCapital: 22000, // Leaves procurement + pouches + labels
    minOwnContribution: 10000, // 20%
    requiredLoan: 40000,
    feasibleWithOwnCapitalOnly: true, // Can start right away with ₹50,000 without loan
    equipmentList: ["Micro Pulverizer / Grinder (1 HP)", "Impulse Heat Sealer Machine", "Digital Precision Scale (0.1g - 5kg)", "Drying Trays & Mesh Nets"],
    estimatedMonthlyExpenses: {
      rawMaterial: 12000,
      rentUtilities: 2500,
      labor: 0, // Self-operated / family
      packagingLogistics: 3000,
    },
    revenueAssumptions: "Sale of 150 kg powder @ ₹200-₹260/kg through local medical/organic stores and weekly markets.",
    monthlyRevenueMin: 30000,
    monthlyRevenueMax: 39000,
    risks: ["Moisture during monsoon seasons", "Inconsistent leaf supply during dry months"],
    requiredSkills: ["Hygienic food handling", "Packaging & basic label compliance", "Weighing accuracy"],
    requiredPermissions: ["FSSAI Basic Registration (₹100/yr)", "Udyam MSME Registration (Free)"],
    applicableSchemes: ["mudra-shishu", "pmfme-seed", "pm-vishwakarma"],
    suitableDistricts: "all",
  },
  {
    id: "micro-tailoring-boutique",
    name: "Rural Tailoring & Blouse Customization Unit",
    sector: "Textile",
    tier: "tierA",
    tierLabel: "Small / Micro Investment",
    description: "Apparel alterations, blouse stitching, traditional saree fall-beading, and school uniform repairs catering directly to village and taluk households.",
    totalCost: 45000,
    equipmentCost: 32000, // Industrial motorized sewing machine + overlock + iron
    workingCapital: 13000, // Threads, needles, accessories, lining cloth
    minOwnContribution: 10000,
    requiredLoan: 35000,
    feasibleWithOwnCapitalOnly: true,
    equipmentList: ["Single Needle Lockstitch Motor Machine", "3-Thread Overlock Edge Cutter", "Heavy Dry Iron & Cutting Board", "Cutting Shears & Accessories"],
    estimatedMonthlyExpenses: {
      rawMaterial: 4000,
      rentUtilities: 2000,
      labor: 0,
      packagingLogistics: 1000,
    },
    revenueAssumptions: "Stitching 60-90 blouses/dresses per month at ₹250-₹450 per unit plus alteration charges.",
    monthlyRevenueMin: 18000,
    monthlyRevenueMax: 32000,
    risks: ["Festival peak demand followed by lean post-harvest months", "Fabric snagging"],
    requiredSkills: ["Garment cutting & measurement", "Machine upkeep & tension tuning"],
    requiredPermissions: ["Local Village Panchayat Trade NOC (if commercial space)", "Udyam MSME Registration"],
    applicableSchemes: ["mudra-shishu", "pm-vishwakarma", "uyegp-tn"],
    suitableDistricts: "all",
  },
  {
    id: "micro-banana-chips",
    name: "Batch Fried Banana & Tapioca Chips Making Unit",
    sector: "Food Processing",
    tier: "tierA",
    tierLabel: "Small / Micro Investment",
    description: "Fresh production of raw Nendran banana and cassava chips fried in wood-cold pressed coconut/groundnut oil, sealed in moisture-proof pouches for tea stalls and bus stops.",
    totalCost: 75000,
    equipmentCost: 42000, // Commercial stainless steel gas fryer + rotary banana slicer
    workingCapital: 33000, // Raw bananas, oil, salt, spices, gas cylinder deposit
    minOwnContribution: 15000,
    requiredLoan: 60000,
    feasibleWithOwnCapitalOnly: false,
    equipmentList: ["Commercial LPG Deep Fryer with Thermostat", "Adjustable Stainless Steel Rotary Slicer", "Oil Centrifuge De-Oiler (Manual/Motor)", "Continuous Nitrogen/Impulse Sealer"],
    estimatedMonthlyExpenses: {
      rawMaterial: 28000,
      rentUtilities: 4500,
      labor: 0,
      packagingLogistics: 3500,
    },
    revenueAssumptions: "Production and supply of 20-30 kg/day to 15 nearby tea stalls and bakery counters @ ₹180/kg.",
    monthlyRevenueMin: 45000,
    monthlyRevenueMax: 65000,
    risks: ["Fluctuations in edible oil and raw green banana farmgate rates", "Oil shelf-life control"],
    requiredSkills: ["Frying temperature control", "Seasoning uniformity", "Stock rotation"],
    requiredPermissions: ["FSSAI Basic Registration", "Local Panchayat Health Certificate", "Udyam Registration"],
    applicableSchemes: ["mudra-shishu", "pmfme-seed", "uyegp-tn"],
    suitableDistricts: ["erode", "coimbatore", "tiruppur", "kanniyakumari", "theni", "salem", "thanjavur"],
  },
  {
    id: "micro-two-wheeler-service",
    name: "Village Two-Wheeler Quick-Service & Puncture Hub",
    sector: "Automobile Workshop",
    tier: "tierA",
    tierLabel: "Small / Micro Investment",
    description: "Compact roadside motorbike servicing point handling oil changes, brake adjustments, chain lube, tyre puncture repair, and air pressure refills along connecting village roads.",
    totalCost: 90000,
    equipmentCost: 62000, // Mini air compressor + toolkit + tyre inflator + oil tray
    workingCapital: 28000, // Stock of 2T/4T engine oils, spark plugs, tubes, patches
    minOwnContribution: 20000,
    requiredLoan: 70000,
    feasibleWithOwnCapitalOnly: false,
    equipmentList: ["1.5 HP Electric Air Compressor with Tank", "Tubeless Puncture Kit & Tyre Levers", "Multi-Spec Spanner, Socket & T-Handle Kit", "Pneumatic Impact Wrench & Oil Sump Pan"],
    estimatedMonthlyExpenses: {
      rawMaterial: 14000,
      rentUtilities: 3500,
      labor: 0,
      packagingLogistics: 1500,
    },
    revenueAssumptions: "8-12 bike services and 15-20 punctures per day during transit peak hours.",
    monthlyRevenueMin: 32000,
    monthlyRevenueMax: 48000,
    risks: ["Power cuts affecting single-phase compressor recharge", "Spare parts obsolescence"],
    requiredSkills: ["Motorcycle mechanics basics", "Tyre patch vulcanization"],
    requiredPermissions: ["Shops & Commercial Establishments Act", "Udyam MSME Registration"],
    applicableSchemes: ["mudra-shishu", "pm-vishwakarma", "uyegp-tn"],
    suitableDistricts: "all",
  },

  // ==========================================
  // LEVEL B: MEDIUM INVESTMENT (₹2,00,000 – ₹5,00,000)
  // Reachable with ₹50,000 own capital + Mudra Kishore / UYEGP
  // ==========================================
  {
    id: "med-oil-cold-press",
    name: "Cold-Pressed Wooden Cold Oil Ghani (Marachekku)",
    sector: "Food Processing",
    tier: "tierB",
    tierLabel: "Medium Investment (2–5 Lakhs)",
    description: "Traditional Vaagai-wood rotary extractor crushing sesame, groundnut, and coconut into virgin, chemical-free cold-pressed edible oils sought after by health-conscious families.",
    totalCost: 380000,
    equipmentCost: 260000, // Rotary Marachekku machine (2-3 HP) + Filter press + SS Storage tank
    workingCapital: 120000, // Farmgate purchase of 1.5 tons sesame / groundnut seeds
    minOwnContribution: 50000, // Perfect for ₹50,000 entrepreneur!
    requiredLoan: 250000,
    feasibleWithOwnCapitalOnly: false,
    equipmentList: ["Single-Head Motorized Vaagai Wood Chekku Unit", "Stainless Steel 10-Plate Oil Filter Press", "SS 304 Food-Grade Oil Sedimentation Tanks", "Semi-Automatic Liquid Pouch/Bottle Filler"],
    estimatedMonthlyExpenses: {
      rawMaterial: 95000,
      rentUtilities: 8500,
      labor: 12000, // 1 helper
      packagingLogistics: 6500,
    },
    revenueAssumptions: "Crushing 800-1100 kg seeds/month yielding 350L premium oil @ ₹300-₹360/L plus oil cake byproduct (Pinnaku) @ ₹35/kg.",
    monthlyRevenueMin: 125000,
    monthlyRevenueMax: 165000,
    risks: ["Oilseed seasonal harvest price spikes", "Wood bowl wear requiring replacement every 18 months"],
    requiredSkills: ["Seed moisture testing", "Chekku rotational speed regulation", "FSSAI compliance"],
    requiredPermissions: ["FSSAI State/Basic License", "GST Registration", "Udyam MSME Certificate", "Pollution Control Board Green Category Consent"],
    applicableSchemes: ["uyegp-tn", "mudra-kishore", "pmfme-micro", "needs-tn"],
    suitableDistricts: ["erode", "salem", "thanjavur", "coimbatore", "tiruppur", "namakkal", "dindigul", "karur", "madurai"],
  },
  {
    id: "med-coir-pith-blocks",
    name: "Coir Pith 5kg Hydroponic Grow Block Compaction Unit",
    sector: "Coir",
    tier: "tierB",
    tierLabel: "Medium Investment (2–5 Lakhs)",
    description: "Desalinated coir pith compressed into compact 5:1 expansion ratio blocks used extensively for greenhouse nursery horticultures, terrariums, and home gardening.",
    totalCost: 450000,
    equipmentCost: 310000, // 5kg Hydraulic Briquetting Press + screening trommel
    workingCapital: 140000, // Washed coir dust, strapping rolls, shrink film
    minOwnContribution: 60000,
    requiredLoan: 320000,
    feasibleWithOwnCapitalOnly: false,
    equipmentList: ["5kg Hydraulic Horizontal Coir Pith Briquette Press", "Rotary Screening Trommel Sifter", "Shrink-Wrapping Machine & Palletizing Tools", "EC & pH Digital Meters"],
    estimatedMonthlyExpenses: {
      rawMaterial: 75000,
      rentUtilities: 11000,
      labor: 16000,
      packagingLogistics: 8500,
    },
    revenueAssumptions: "Producing 800-1200 blocks monthly @ ₹140-₹175 per block for nursery distributors and regional exporters.",
    monthlyRevenueMin: 130000,
    monthlyRevenueMax: 190000,
    risks: ["Water scarcity for de-salting wash in peak summer", "Monsoon moisture drying delays"],
    requiredSkills: ["Electric conductivity (EC) testing", "Hydraulic pressure safety", "Dust management"],
    requiredPermissions: ["Tamil Nadu Pollution Control Board (TNPCB) Consent", "Udyam Registration", "Factory Inspectorate NOC"],
    applicableSchemes: ["coir-vikas-yojana", "uyegp-tn", "needs-tn", "mudra-kishore"],
    suitableDistricts: ["coimbatore", "thanjavur", "kanniyakumari", "dindigul", "tiruppur", "tenkasi", "thoothukudi"],
  },
  {
    id: "med-cattle-feed-mixer",
    name: "Custom Balanced Cattle & Poultry Feed Mash Plant",
    sector: "Dairy",
    tier: "tierB",
    tierLabel: "Medium Investment (2–5 Lakhs)",
    description: "Grinding dry maize, bran, oil cakes, mineral mixture, and salt into nutritionally balanced dairy mash feed formulated for high milk yield in local cows.",
    totalCost: 360000,
    equipmentCost: 240000, // Hammer mill + ribbon blender mixer + stitching machine
    workingCapital: 120000, // Grains, de-oiled cakes, bags
    minOwnContribution: 50000,
    requiredLoan: 260000,
    feasibleWithOwnCapitalOnly: false,
    equipmentList: ["Heavy Duty Hammer Mill Grinder (5 HP)", "Vertical / Ribbon Batch Feed Mixer (500 kg)", "Automatic Bag Mouth Stitching Unit", "Digital Platform Weighing Scale"],
    estimatedMonthlyExpenses: {
      rawMaterial: 90000,
      rentUtilities: 7000,
      labor: 14000,
      packagingLogistics: 5000,
    },
    revenueAssumptions: "Supplying 10-14 tons of 50kg feed bags per month to 40-60 local dairy farmers at competitive farmgate prices.",
    monthlyRevenueMin: 135000,
    monthlyRevenueMax: 175000,
    risks: ["Raw grain price spikes", "Farmer credit cycle recovery delays"],
    requiredSkills: ["Ruminant feed formulations", "Grain moisture control", "Machinery maintenance"],
    requiredPermissions: ["Commercial Trade License", "Udyam Registration", "Fire NOC"],
    applicableSchemes: ["uyegp-tn", "pmfme-micro", "mudra-kishore"],
    suitableDistricts: "all",
  },
  {
    id: "med-paper-plate-napkin",
    name: "Automated Areca Leaf / Paper Plate & Napkin Press",
    sector: "Manufacturing",
    tier: "tierB",
    tierLabel: "Medium Investment (2–5 Lakhs)",
    description: "Eco-friendly natural areca palm leaf plate pressing and biodegradable food-grade paper cup manufacturing for functions, caterers, and temple festivals.",
    totalCost: 320000,
    equipmentCost: 220000, // Double die hydraulic heat press + paper cup forming machine
    workingCapital: 100000, // Dried areca sheaths, PE/PLA coated paper rolls
    minOwnContribution: 45000,
    requiredLoan: 235000,
    feasibleWithOwnCapitalOnly: false,
    equipmentList: ["Double Die Hydraulic Areca Palm Plate Press", "Semi-Automatic Ultrasonic Paper Cup Forming Machine", "Edge Trimmer & Heated Moulds", "Shrink Film Bundler"],
    estimatedMonthlyExpenses: {
      rawMaterial: 68000,
      rentUtilities: 6500,
      labor: 10000,
      packagingLogistics: 4500,
    },
    revenueAssumptions: "60,000-90,000 cups and 12,000 plates monthly supplied to local wholesalers and event caterers.",
    monthlyRevenueMin: 110000,
    monthlyRevenueMax: 155000,
    risks: ["Heater coil burnt outs", "Local competition from non-biodegradable plastics"],
    requiredSkills: ["Hydraulic temperature calibration", "Mould alignment", "Safe paper feeding"],
    requiredPermissions: ["Udyam MSME Registration", "Panchayat License"],
    applicableSchemes: ["uyegp-tn", "mudra-kishore", "pm-vishwakarma"],
    suitableDistricts: "all",
  },

  // ==========================================
  // LEVEL C: GROWTH / LARGE INVESTMENT (₹5,00,000 – ₹25,00,000+)
  // Supported by Tamil Nadu NEEDS (up to 75L subsidy), PMEGP (35%), or Mudra Tarun
  // ==========================================
  {
    id: "growth-turmeric-processing",
    name: "Integrated Turmeric Value-Addition & Curcumin Extraction Unit",
    sector: "Food Processing",
    tier: "tierC",
    tierLabel: "Growth / Large Investment (5L–25L+)",
    description: "Boiling, solar-tunnel drying, polishing, and cryogenic micro-grinding of GI-tagged Erode/Salem finger turmeric into high-curcumin certified powder for retail export and pharmaceuticals.",
    totalCost: 1450000,
    equipmentCost: 980000, // Turmeric boiler, mechanical polisher, pin mill pulverizer, metal detector
    workingCapital: 470000, // Raw turmeric procurement directly from APMC regulated mandis
    minOwnContribution: 145000, // 10% under NEEDS / PMEGP
    requiredLoan: 942500, // Remaining after 25%-35% subsidy
    feasibleWithOwnCapitalOnly: false,
    equipmentList: ["Steam Boiler & Blanching Drum (500 kg/batch)", "Rotary Cylindrical Turmeric Polishing Machine", "Pin Mill / Cyclone Grinder with Dust Collector", "Continuous Band Sealer with Nitrogen Flushing", "In-Line Gravity Metal Detector"],
    estimatedMonthlyExpenses: {
      rawMaterial: 280000,
      rentUtilities: 22000,
      labor: 38000, // 3 operators
      packagingLogistics: 24000,
    },
    revenueAssumptions: "Processing 4 to 6 metric tons of raw turmeric monthly into branded 100g, 250g, and 1kg vacuum sealed pouches.",
    monthlyRevenueMin: 420000,
    monthlyRevenueMax: 580000,
    risks: ["Turmeric commodity auction index volatility", "Moisture standards enforcement in wet weather"],
    requiredSkills: ["Steam blanching timing", "Curcumin preservation milling", "Quality lab testing"],
    requiredPermissions: ["FSSAI Manufacturing State License", "TNPCB Orange/Green Category Consent", "GST Registration", "Legal Metrology Packaged Commodities License", "Udyam MSME Certificate"],
    applicableSchemes: ["needs-tn", "pmegp-central", "pmfme-micro", "cgtmse-guarantee"],
    suitableDistricts: ["erode", "salem", "dharmapuri", "namakkal", "coimbatore", "karur"],
  },
  {
    id: "growth-garment-manufacturing",
    name: "Knitted Cotton Hosiery & Garment Export Job-Work Unit",
    sector: "Garment Manufacturing",
    tier: "tierC",
    tierLabel: "Growth / Large Investment (5L–25L+)",
    description: "High-speed 12-workstation industrial sewing line specializing in circular knit t-shirts, innerwear, and kidswear contracts for Tiruppur cluster aggregators.",
    totalCost: 1800000,
    equipmentCost: 1250000, // 12 Direct Drive Overlock, Flatlock, Lockstitch machines + cutting table
    workingCapital: 550000, // Fabric rolls, trims, sewing threads, operator wages buffer
    minOwnContribution: 180000, // 10%
    requiredLoan: 1170000,
    feasibleWithOwnCapitalOnly: false,
    equipmentList: ["12 Direct-Drive Computerized Lockstitch & Overlock Machines", "5-Thread Flatlock Interlock Machine", "End-Cutter & Heavy Electric Fabric Band Knife", "Thread Sucking & Stain Removing Guns", "Diesel Generator Backup (15 kVA)"],
    estimatedMonthlyExpenses: {
      rawMaterial: 190000, // Fabric, ribs, threads
      rentUtilities: 28000,
      labor: 96000, // 8-12 tailors
      packagingLogistics: 18000,
    },
    revenueAssumptions: "Contract stitching of 18,000-24,000 units monthly at ₹18-₹28 job rate per piece.",
    monthlyRevenueMin: 410000,
    monthlyRevenueMax: 560000,
    risks: ["Operator attrition and skilled tailor shortages", "Buyer quality rejection penalties"],
    requiredSkills: ["Apparel industrial engineering (SAM)", "In-line needle inspection", "Fabric shrinkage calculation"],
    requiredPermissions: ["Factories Act License", "TNPCB Consent", "ESI & EPF Registration", "GST Registration"],
    applicableSchemes: ["needs-tn", "pmegp-central", "cgtmse-guarantee", "mudra-tarun"],
    suitableDistricts: ["tiruppur", "coimbatore", "karur", "namakkal", "salem", "erode", "dindigul"],
  },
  {
    id: "growth-dairy-chilling-plant",
    name: "Bulk Milk Cooling (BMC) & Value-Added Paneer/Ghee Unit",
    sector: "Dairy",
    tier: "tierC",
    tierLabel: "Growth / Large Investment (5L–25L+)",
    description: "Collection of 2000 liters/day raw cow milk with instant chilling to 4°C in a Bulk Milk Cooler, converting surplus milk into premium vacuum-packed Paneer, Curd, and Desi Ghee.",
    totalCost: 2200000,
    equipmentCost: 1550000, // 2000L SS BMC tank, cream separator, ghee boiler, paneer press, cold room
    workingCapital: 650000, // Milk farmer daily payouts advance buffer
    minOwnContribution: 220000,
    requiredLoan: 1430000,
    feasibleWithOwnCapitalOnly: false,
    equipmentList: ["2000 Liter Direct Expansion Bulk Milk Cooler (BMC)", "Continuous Centrifugal Cream Separator", "Steam Jacketed Ghee Settling & Boiling Kettle", "Pneumatic Stainless Steel Paneer Press", "Walk-In Insulated Cold Room (2°C - 4°C)"],
    estimatedMonthlyExpenses: {
      rawMaterial: 880000, // Raw milk procurement from 80-120 farm households
      rentUtilities: 36000,
      labor: 45000,
      packagingLogistics: 28000,
    },
    revenueAssumptions: "Wholesale chilled milk supply to private dairies @ ₹38/L + 200 kg Paneer/week @ ₹340/kg + 150 kg Ghee/month @ ₹650/kg.",
    monthlyRevenueMin: 1100000,
    monthlyRevenueMax: 1350000,
    risks: ["Cold chain breakdown during grid power trips", "Seasonal sour milk rejection"],
    requiredSkills: ["Lactometer / Gerber fat-SNF testing", "Dairy microbiological hygiene", "Refrigeration compressor monitoring"],
    requiredPermissions: ["FSSAI Manufacturing License", "Local Panchayat Health NOC", "TNPCB Water Consent", "Udyam MSME"],
    applicableSchemes: ["needs-tn", "pmegp-central", "pmfme-micro", "cgtmse-guarantee"],
    suitableDistricts: "all",
  },
];

/**
 * Filter and categorize businesses based on user input
 * 
 * @param {Object} criteria
 * @param {number} criteria.ownCapital - e.g. 50000
 * @param {string} criteria.preferredSector - 'all' or specific sector name
 * @param {string} criteria.districtId - e.g. 'erode'
 * @param {string} criteria.locationType - 'rural' | 'urban'
 */
export const getStratifiedRecommendations = ({
  ownCapital = 50000,
  preferredSector = "all",
  districtId = "all",
}) => {
  const cap = Number(ownCapital) || 50000;

  // Filter by sector if specified
  let matches = BUSINESS_CATALOG.filter((b) => {
    if (preferredSector !== "all" && b.sector.toLowerCase() !== preferredSector.toLowerCase()) {
      return false;
    }
    if (b.suitableDistricts !== "all" && Array.isArray(b.suitableDistricts)) {
      if (districtId !== "all" && !b.suitableDistricts.includes(districtId.toLowerCase())) {
        return false;
      }
    }
    return true;
  });

  // If strict filtering gives too few results, relax sector match
  if (matches.length === 0) {
    matches = BUSINESS_CATALOG;
  }

  // Tier A: Micro (under 1.5L total cost OR feasible directly with user's own capital)
  const tierA = matches.filter(
    (b) => b.tier === "tierA" || b.totalCost <= cap * 2
  );

  // Tier B: Medium (between 2L and 5L total cost, needing small to medium loan)
  const tierB = matches.filter(
    (b) => b.tier === "tierB" || (b.totalCost > 150000 && b.totalCost <= 500000)
  );

  // Tier C: Growth / Large (above 5L total cost, needs institutional loan + government subsidy like NEEDS/PMEGP)
  const tierC = matches.filter(
    (b) => b.tier === "tierC" || b.totalCost > 500000
  );

  return {
    tierA: tierA.slice(0, 3),
    tierB: tierB.slice(0, 3),
    tierC: tierC.slice(0, 3),
  };
};
