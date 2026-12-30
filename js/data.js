/* EVERYTHING YOU NEED TO REPLACE IS IN THIS FILE.
   Prices, pack sizes and stock are SAMPLES. Fields left as null show as
   "To be added" on the site, so nothing is presented as real by accident. */
window.STORE = {
  name: "YourPharmacy",
  demo: true, // false hides the sample-data bar. Checkout still needs a real backend.
  phone: null,
  email: null,
  address: null,
  pcnLicence: null,
  pcnRegistration: null,
  pharmacist: { name: null, registration: null, licenceStatus: null },
  deliveryFee: 1500,
  freeDeliveryFrom: 20000
};

window.CATEGORIES = [
  { id: "pain", name: "Pain & fever", hue: 12 },
  { id: "cold", name: "Cough, cold & allergy", hue: 205 },
  { id: "stomach", name: "Stomach & digestion", hue: 150 },
  { id: "skin", name: "Skin care", hue: 330 },
  { id: "firstaid", name: "First aid", hue: 2 },
  { id: "vitamins", name: "Vitamins & minerals", hue: 38 },
  { id: "devices", name: "Health devices", hue: 230 }
];

/* art: box | bottle | tube | device. limit: most units per order.
   medicine: true shows the medicine-only facts (strength, dosage, NAFDAC no.). */
window.PRODUCTS = [
  { id: "paracetamol-500", name: "Paracetamol 500 mg tablets", cat: "pain", form: "Tablet", active: "Paracetamol", strength: "500 mg", pack: "96 tablets", price: 1800, was: 2200, stock: 40, limit: 2, medicine: true, featured: true, art: "box",
    use: "For relief of mild to moderate pain and fever.",
    warnings: ["Do not take with any other product that contains paracetamol.", "Taking too much can cause serious liver damage. Get medical help at once after an overdose, even if you feel well.", "Ask a pharmacist first if you have liver or kidney disease."] },
  { id: "ibuprofen-200", name: "Ibuprofen 200 mg tablets", cat: "pain", form: "Tablet", active: "Ibuprofen", strength: "200 mg", pack: "24 tablets", price: 1500, stock: 25, limit: 2, medicine: true, featured: true, art: "box",
    use: "For relief of pain, inflammation and fever.",
    warnings: ["Do not use if you have had a stomach ulcer or a reaction to aspirin or similar painkillers.", "Ask a pharmacist or doctor first if you are pregnant or have asthma, heart, kidney or stomach problems."] },
  { id: "paracetamol-susp", name: "Paracetamol oral suspension", cat: "pain", form: "Liquid", active: "Paracetamol", strength: "120 mg / 5 ml", pack: "100 ml", price: 1300, stock: 18, limit: 2, medicine: true, art: "bottle",
    use: "For relief of pain and fever in children.",
    warnings: ["Measure each dose with the device supplied, never a kitchen spoon.", "Do not give with any other product that contains paracetamol.", "Ask a pharmacist or doctor before giving to a baby."] },
  { id: "cetirizine-10", name: "Cetirizine 10 mg tablets", cat: "cold", form: "Tablet", active: "Cetirizine hydrochloride", strength: "10 mg", pack: "30 tablets", price: 2400, was: 3000, stock: 32, limit: 3, medicine: true, featured: true, art: "box",
    use: "For relief of hay fever and other allergy symptoms.",
    warnings: ["May cause drowsiness. Do not drive or use machines if affected.", "Ask a pharmacist first if you have kidney disease."] },
  { id: "loratadine-10", name: "Loratadine 10 mg tablets", cat: "cold", form: "Tablet", active: "Loratadine", strength: "10 mg", pack: "30 tablets", price: 2600, stock: 0, limit: 3, medicine: true, art: "box",
    use: "For relief of hay fever and other allergy symptoms.",
    warnings: ["Ask a pharmacist first if you have liver disease, are pregnant or are breastfeeding."] },
  { id: "saline-spray", name: "Saline nasal spray", cat: "cold", form: "Spray", active: "Sodium chloride", strength: "0.9%", pack: "30 ml", price: 2100, stock: 21, limit: 5, medicine: true, art: "bottle",
    use: "Helps moisten and clear a blocked or dry nose.",
    warnings: ["Do not share the bottle, to avoid spreading infection."] },
  { id: "ors", name: "Oral rehydration salts", cat: "stomach", form: "Sachet", active: "Glucose and electrolytes", strength: "Per sachet, see label", pack: "10 sachets", price: 1200, stock: 60, limit: 5, medicine: true, featured: true, art: "box",
    use: "Replaces fluid and salts lost through diarrhoea.",
    warnings: ["Mix with exactly the amount of clean water stated on the sachet.", "Get medical help for a baby with diarrhoea, blood in the stool, or signs of severe dehydration."] },
  { id: "antacid", name: "Antacid oral suspension", cat: "stomach", form: "Liquid", active: "Aluminium hydroxide, magnesium hydroxide", strength: "See label", pack: "200 ml", price: 1900, was: 2300, stock: 27, limit: 3, medicine: true, art: "bottle",
    use: "For relief of heartburn and indigestion.",
    warnings: ["Can stop other medicines from being absorbed properly. Ask a pharmacist about timing.", "Ask a pharmacist first if you have kidney disease."] },
  { id: "clotrimazole", name: "Clotrimazole 1% cream", cat: "skin", form: "Cream", active: "Clotrimazole", strength: "1%", pack: "20 g", price: 1700, stock: 34, limit: 3, medicine: true, featured: true, art: "tube",
    use: "For fungal skin infections such as athlete's foot and ringworm.",
    warnings: ["For use on the skin only. Avoid the eyes.", "See a pharmacist or doctor if it does not improve."] },
  { id: "petroleum-jelly", name: "Petroleum jelly", cat: "skin", form: "Ointment", active: null, strength: null, pack: "250 g", price: 1400, stock: 50, limit: 10, medicine: false, art: "tube",
    use: "Protects and softens dry skin.", warnings: ["For use on the skin only."] },
  { id: "sunscreen", name: "Sunscreen lotion SPF 50", cat: "skin", form: "Lotion", active: null, strength: null, pack: "100 ml", price: 6500, was: 7800, stock: 14, limit: 10, medicine: false, art: "tube",
    use: "Helps protect skin against UVA and UVB.", warnings: ["Reapply as the label directs.", "Avoid the eyes."] },
  { id: "povidone", name: "Povidone-iodine 10% solution", cat: "firstaid", form: "Liquid", active: "Povidone-iodine", strength: "10%", pack: "100 ml", price: 1600, stock: 22, limit: 3, medicine: true, art: "bottle",
    use: "Antiseptic for minor cuts and grazes.",
    warnings: ["For use on the skin only.", "Do not use if you are allergic to iodine. Ask a pharmacist first if you have a thyroid condition, are pregnant or are breastfeeding."] },
  { id: "plasters", name: "Adhesive plasters, assorted", cat: "firstaid", form: "Dressing", active: null, strength: null, pack: "100 pieces", price: 1100, stock: 80, limit: 10, medicine: false, art: "box",
    use: "Covers minor cuts and blisters.", warnings: ["Clean and dry the skin before applying."] },
  { id: "vitamin-c", name: "Vitamin C 100 mg tablets", cat: "vitamins", form: "Tablet", active: "Ascorbic acid", strength: "100 mg", pack: "100 tablets", price: 1000, stock: 70, limit: 5, medicine: true, featured: true, art: "bottle",
    use: "Vitamin C supplement.", warnings: ["Do not take more than the label directs.", "Ask a pharmacist first if you have had kidney stones."] },
  { id: "zinc", name: "Zinc 20 mg dispersible tablets", cat: "vitamins", form: "Tablet", active: "Zinc sulfate", strength: "20 mg zinc", pack: "10 tablets", price: 900, stock: 45, limit: 3, medicine: true, art: "box",
    use: "Used alongside oral rehydration salts for diarrhoea in children.",
    warnings: ["Ask a pharmacist for the right dose for your child's age."] },
  { id: "thermometer", name: "Digital thermometer", cat: "devices", form: "Device", active: null, strength: null, pack: "1 unit", price: 3500, was: 4200, stock: 16, limit: 5, medicine: false, featured: true, art: "device",
    use: "Measures body temperature.", warnings: ["Clean before and after each use."] },
  { id: "bp-monitor", name: "Upper-arm blood pressure monitor", cat: "devices", form: "Device", active: null, strength: null, pack: "1 unit with cuff", price: 32000, was: 36000, stock: 6, limit: 2, medicine: false, featured: true, art: "device",
    use: "Measures blood pressure at home.", warnings: ["Do not change your medicines based on home readings alone. Speak to your doctor."] }
];
