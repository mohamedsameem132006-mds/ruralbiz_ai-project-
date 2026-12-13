/**
 * Coordinates (Lat, Lng) for the headquarters / major centers of all 38 districts of Tamil Nadu
 */
export const TN_DISTRICT_COORDINATES = {
  ariyalur: { lat: 11.1401, lng: 79.0786 },
  chengalpattu: { lat: 12.6841, lng: 79.9836 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  coimbatore: { lat: 11.0168, lng: 76.9558 },
  cuddalore: { lat: 11.7480, lng: 79.7714 },
  dharmapuri: { lat: 12.1211, lng: 78.1582 },
  dindigul: { lat: 10.3673, lng: 77.9803 },
  erode: { lat: 11.3410, lng: 77.7172 },
  kallakurichi: { lat: 11.7384, lng: 78.9639 },
  kancheepuram: { lat: 12.8342, lng: 79.7036 },
  kanniyakumari: { lat: 8.0883, lng: 77.5385 },
  karur: { lat: 10.9601, lng: 78.0766 },
  krishnagiri: { lat: 12.5186, lng: 78.2137 },
  madurai: { lat: 9.9252, lng: 78.1198 },
  mayiladuthurai: { lat: 11.1035, lng: 79.6550 },
  nagapattinam: { lat: 10.7672, lng: 79.8424 },
  namakkal: { lat: 11.2189, lng: 78.1674 },
  nilgiris: { lat: 11.4102, lng: 76.6950 },
  perambalur: { lat: 11.2342, lng: 78.8821 },
  pudukkottai: { lat: 10.3797, lng: 78.8208 },
  ramanathapuram: { lat: 9.3639, lng: 78.8395 },
  ranipet: { lat: 12.9299, lng: 79.3327 },
  salem: { lat: 11.6643, lng: 78.1460 },
  sivaganga: { lat: 9.8433, lng: 78.4809 },
  tenkasi: { lat: 8.9594, lng: 77.3161 },
  thanjavur: { lat: 10.7870, lng: 79.1378 },
  theni: { lat: 10.0104, lng: 77.4768 },
  thoothukudi: { lat: 8.7642, lng: 78.1348 },
  tiruchirappalli: { lat: 10.7905, lng: 78.7047 },
  tirunelveli: { lat: 8.7139, lng: 77.7567 },
  tirupathur: { lat: 12.4958, lng: 78.5678 },
  tiruppur: { lat: 11.1085, lng: 77.3411 },
  tiruvallur: { lat: 13.1432, lng: 79.9079 },
  tiruvannamalai: { lat: 12.2253, lng: 79.0747 },
  tiruvarur: { lat: 10.7725, lng: 79.6365 },
  vellore: { lat: 12.9165, lng: 79.1325 },
  viluppuram: { lat: 11.9401, lng: 79.4861 },
  virudhunagar: { lat: 9.5872, lng: 77.9514 },
};

/**
 * Standard business categories and Google Places mapping
 */
export const LOCATION_BUSINESS_CATEGORIES = [
  { id: "bakery", label: "Bakery & Confectionery", types: ["bakery", "cafe"], isCompetitor: true },
  { id: "restaurant", label: "Restaurant & Eatery", types: ["restaurant", "meal_takeaway"], isCompetitor: true },
  { id: "grocery", label: "Grocery & Kirana Store", types: ["grocery_or_supermarket", "convenience_store"], isCompetitor: true },
  { id: "supermarket", label: "Supermarket & Mini Mart", types: ["supermarket", "department_store"], isCompetitor: true },
  { id: "textile", label: "Textile & Clothing Store", types: ["clothing_store"], isCompetitor: true },
  { id: "garment_mfg", label: "Garment Manufacturing Unit", types: ["factory", "industrial"], isCompetitor: true },
  { id: "food_processing", label: "Food Processing & Milling", types: ["food", "store"], isCompetitor: true },
  { id: "dairy", label: "Dairy & Milk Chilling Center", types: ["food", "store"], isCompetitor: true },
  { id: "poultry", label: "Poultry & Farm Feed Shop", types: ["store"], isCompetitor: true },
  { id: "agriculture", label: "Agriculture Inputs & Fertilizers", types: ["hardware_store", "store"], isCompetitor: true },
  { id: "automobile", label: "Automobile Two/Four Wheeler Workshop", types: ["car_repair", "car_dealer"], isCompetitor: true },
  { id: "pharmacy", label: "Pharmacy & Medical Shop", types: ["pharmacy", "drugstore"], isCompetitor: true },
  { id: "electronics", label: "Electronics & Mobile Store", types: ["electronics_store"], isCompetitor: true },
  { id: "hardware", label: "Hardware & Electricals", types: ["hardware_store"], isCompetitor: true },
  { id: "wholesale", label: "Wholesale Trade Distribution", types: ["storage", "store"], isCompetitor: true },
  { id: "retail", label: "General Rural Retail", types: ["store"], isCompetitor: true },
  { id: "other", label: "Custom / Other Category", types: ["point_of_interest"], isCompetitor: true },
];

/**
 * Public Infrastructure & Complementary Categories
 */
export const INFRASTRUCTURE_CATEGORIES = [
  { id: "bus_station", label: "Bus Station / Stop", icon: "bus", types: ["bus_station", "transit_station"] },
  { id: "train_station", label: "Railway Station", icon: "train", types: ["train_station"] },
  { id: "market", label: "Public Market / Weekly Mandi / Santhai", icon: "shopping-bag", types: ["market", "grocery_or_supermarket"] },
  { id: "school_college", label: "Schools & Colleges", icon: "graduation-cap", types: ["school", "university"] },
  { id: "hospital", label: "Hospital / Primary Health Center (PHC)", icon: "activity", types: ["hospital", "doctor"] },
  { id: "bank", label: "Bank & ATM Facilities", icon: "landmark", types: ["bank", "atm"] },
];
