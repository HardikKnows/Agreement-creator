// src/Services/defaults.js
// Central place for static text, dropdown options, and PDF default values.
// Seeded so a freshly-opened form already matches the original agreement.

export const CONTRACTOR = {
  name: "BRICKMASON CONSTRUCTIONS",
  addressLines: [
    "1st Floor Beside Jila Panchayat Campus Gate,",
    "Tikonia Chauraha,",
    "Sultanpur,",
    "Uttar Pradesh - 228001",
  ],
};

// ---- Page 6: Scope of Work dropdown options ----
export const SCOPE_OPTIONS = {
  cement: ["UltraTech", "ACC Gold", "Ambuja", "Shree Cement"],
  bricks: ["AVVAL", "Fly Ash", "First Quality"],
  steel: ["Kamdhenu", "Kay2", "TATA Tiscon", "JSW"],
  wood: ["Malaysian Sakhu", "Sagwan", "Teak"],
};

// Static scope-of-work lines (printed verbatim after the dropdown choices).
export const SCOPE_STATIC_LINES = [
  "Earth work in excavations and back fill for foundations.",
  "Super structure PCC/RCC work for columns, beams and roof slabs, shuttering, and scaffolding.",
  "Height between floor to ceiling will be 10'9\"-11' for both the floors.",
  "All Outer walls will be of 9\" in thickness below tie beam & 4\" above tie beam.",
  "Plaster of Inner walls & Elevation.",
];

// ---- Page 7-8: Specification numeric defaults ----
export const SPEC_DEFAULTS = {
  // Foundation
  excavationLength: "4'",
  excavationWidth: "4'",
  excavationDepth: "5'",
  foundationMatting: "3'6\" x 3'6\"",
  foundationMortar: "1:3:3",
  // Tie beam
  tieBeamSize: '9"*9" & 9"*12"',
  tieBeamBars: "6-8",
  tieBeamBarSize: "12mm & 16mm",
  tieBeamStirrups: "8mm",
  tieBeamSpacing: "7 inches",
  tieBeamMortar: "1:3:3",
  // Column
  columnSize: '9"*9" & 9"*14"',
  columnBars: "6-8",
  columnBarSize: "12mm & 16mm",
  columnStirrups: "8mm",
  columnSpacing: "7 inches",
  columnMortar: "1:3:3",
  // Slab
  slabMattingBars: "8mm & 10mm",
  slabBeamBars: "12mm & 16mm",
  slabBeamBarCount: "6-8",
  slabSpacing: "As per Drawing",
  slabMortar: "1:3:3",
  // Parapet
  parapetHeight: "3 ft.",
  parapetMortar: "1:5",
};

// ---- Page 9: Exclusions / Inclusions ----
export const EXCLUSIONS = [
  { key: "falseCeiling", label: "False Ceiling or any kind of Modular/Interior Decor." },
  { key: "wardrobes", label: "Wardrobes or Any Type of wood work except doors and window frames." },
  { key: "bathFrames", label: "Wooden frames of Bathroom." },
  { key: "fansLights", label: "Fans, Lights, AC Units, Paint, Putty, Tiling, Sanitary Fittings." },
  { key: "soilFilling", label: "Earth (SOIL) Filling and any compaction work of soil." },
  { key: "soilLoading", label: "Loading lifting of Soil for filling." },
  { key: "pestControl", label: "Pesticide work on the site." },
];

export const INCLUSIONS = [
  { key: "siteCleaning", label: "Cleaning of the site before and after construction." },
  { key: "soilRefilling", label: "Refilling of the soil used for excavation work and compaction of the same." },
  { key: "drainage", label: "Drainage & Waste Water Plumbing Work. (4-6 kg/cm3 - as per requirement) (Supreme/Parryware)." },
  { key: "cpvc", label: "CPVC fittings of 1 inch & .75 inch for water supply (ISO STANDARD)." },
  { key: "electrical", label: "Electrical Work - Conduiting Work only (Super hard in slab & Moderate in Walls)." },
];

// ---- Page 10: Client Consent predefined clauses ----
export const CLIENT_CONSENT = [
  { key: "access", label: "The Contractor will permit the owner to have access to the said work while the same are under construction & to inspect the same." },
  { key: "inspection", label: "If the Client is not satisfied with the progress or quality of work or materials, they may request an inspection. If the progress is deemed unsatisfactory by the company's report, the Client may terminate the contract by providing 15 days' notice and will cover the cost of completion from any payments due to the Contractor." },
  { key: "termination", label: "If the owner wishes to terminate the contract in between the period of agreement, shall pay the total cost of the existing project (provided by the contractor) with execution rate of 10% immediately." },
  { key: "possession", label: "The owner will not be entitled to take possession of the residential house until the entire amount is paid within the time stipulated herein above." },
  { key: "utilities", label: "Electricity and water shall be supplied by the CLIENT to the CONTRACTOR at no additional cost." },
  { key: "timelyPayment", label: "Timely payment shall be ensured by the CLIENT else time duration of the Project will get exceeded and Loss during that period will be covered by the CLIENT." },
  { key: "earthFilling", label: "The Client will provide any required earth filling and submersible pump for the project." },
  { key: "mutualFaith", label: "The CLIENT and the CONTRACTOR agree to perform their respective duties under the contract in the spirit of mutual faith and good will. Disputes, if any, arising under the contract shall be subject to Jurisdiction of the Court." },
];

// ---- Page 11: Contractor Consent ----
export const CONTRACTOR_CONSENT_INTRO =
  "We are pleased to confirm our consent to undertake the construction of your residence. As your selected contractor, we are committed to delivering high-quality workmanship & ensuring your vision is realized throughout the construction process.";

export const CONTRACTOR_CONSENT = [
  { key: "neighbourDamage", label: "The CONTRACTOR will be responsible for any damage resulting from the construction to any neighbor's property, road, water pipes, cables etc." },
  { key: "defectLiability", label: "The CONTRACTOR will have a defect liability period of one year from the date of completion which includes Structural Defect, Paint, Doors, Windows, Sanitary & Electrical Faults and will be done without any cost." },
  { key: "skilledLabour", label: "The CONTRACTOR shall employ skilled labors, staff and equipped manpower." },
  { key: "cctv", label: "The CONTRACTOR will install a 360-degree night vision camera on-site to provide 24/7 surveillance for the Owner as well as the Contractor." },
  { key: "timeline", label: "We anticipate that the project will commence on the agreed start date and is expected to be completed within approximately 4 to 6 months, based on working days. This timeline is subject to change due to any unforeseen circumstances." },
];

// ---- Page 12: Terms of Payment static notes ----
export const PAYMENT_NOTES = [
  "Rate as agreed for Ground Floor. Any further expansion of area would be charged as agreed upon before start of the work.",
  "Payment shall be done in construction linked installments as set out in the schedule below. Payment should be cleared within seven days of notice by the CONTRACTOR to the CLIENT.",
  "Any major changes on the site will be payable by the client at that moment for that specific work.",
  "For immediate working out, approximate structured area assumed from preliminary drawing supplied by the ARCHITECT to the CONTRACTOR.",
  "If the payment is processed through the bank loan based on work progress, then the amount provided by the bank will be paid to the contractor immediately.",
];

export const PAYMENT_NOTE_FOOTER =
  "NOTE: The value of the materials provided by the client at the project site shall be adjusted and deducted from the total amount agreed upon in the signed project agreement.";

// Default payment table rows (matching the sample agreement).
export const DEFAULT_PAYMENT_ROWS = [
  { scope: "GROUND FLOOR & SEPTIC TANK", area: "2100", rate: "1100" },
  { scope: "BELOW TIE BEAM BRICK WORK", area: "", rate: "", amount: "425000" },
  { scope: "EARTH FILLING", area: "", rate: "", amount: "" },
  { scope: "SUBMERSIBLE", area: "", rate: "", amount: "" },
];

// Default milestones (percentages from the sample agreement).
export const DEFAULT_MILESTONES = [
  { percentage: "5", description: "Upon signing the agreement." },
  { percentage: "25", description: "Upon completion of the P.C.C. (Plain Cement Concrete) work." },
  { percentage: "20", description: "After casting of tie beam." },
  { percentage: "25", description: "Before the shuttering of the Ground floor slab." },
  { percentage: "15", description: "Before ground floor plaster & Conduiting work." },
  { percentage: "8", description: "To initiate Parapet, Mumti work." },
  { percentage: "2", description: "Upon completion of the work." },
];

// Static specification paragraphs (printed verbatim).
export const SPEC_STATIC = {
  intro: [
    "(a) Masonry work shall be of first quality brick with Cement Mortar 1:4 (1 Cement: 4 Coarse Sand) for 4-inch wall & 1:5 (1 Cement: 5 Coarse Sand) For 9-inch wall.",
    "(b) All RCC work such as columns, footings, beams, lintels, projections etc. will be of mixture 1:3:3 (1 Cement: 3 Coarse Sand: 3 Aggregate).",
    "(c) Reinforcement steel shall be as per drawing.",
    "(d) Shuttering work will be done with the good quality of wooden planks where required.",
  ],
  mumti:
    "MUMTI: The space occupied by the stairs will be allocated solely for the construction of the mumti. Any increase in the mumti's area, as outlined in the elevation plans, will incur additional charges.",
  septic:
    "RCC CIRCULAR SEPTIC TANK: Made of reinforced cement concrete, these cylindrical structures are 100% leak-proof, eco-friendly, and ideal for marshy lands, offering a compatible size and shape that is both economical and long-lasting, suitable for both domestic and commercial purposes.",
  ratTrap:
    "BRICK WORK (RAT-TRAP BOND): Below tie beam - 9 inch wall, mortar 1:5. Above tie beam - 4 inch outer & inner walls, mortar 1:4.",
};

// ---- Page 1: Work type checkboxes ----
export const WORK_TYPES = [
  "New Construction",
  "Renovation",
  "Plan & Designing",
  "Interior",
  "Supervision & Consultation",
];

// ---- Page 5: Plot facing (all directions) ----
export const PLOT_FACING_OPTIONS = [
  "North",
  "South",
  "East",
  "West",
  "North East",
  "North West",
  "South East",
  "South West",
];

// ---- Attachment "Append After Page" dropdown ----
// value === "end" appends at the very end; numbers insert after that
// generated page index.
export const ATTACHMENT_AFTER_OPTIONS = [
  { value: "end", label: "End of Agreement" },
  { value: 1, label: "After Page 1" },
  { value: 5, label: "After Page 5" },
  { value: 6, label: "After Page 6" },
  { value: 7, label: "After Page 7" },
  { value: 8, label: "After Page 8" },
  { value: 9, label: "After Page 9" },
  { value: 10, label: "After Page 10" },
  { value: 11, label: "After Page 11" },
  { value: 12, label: "After Page 12" },
  { value: 13, label: "After Page 13" },
];

export const COMPANY_CONTACT = "www.brickmason.in   |   +91 8400400048";

// Helpers --------------------------------------------------------------

export function computeAmount(row) {
  if (row.amount && String(row.amount).trim() !== "") {
    return Number(row.amount) || 0;
  }
  const a = Number(row.area) || 0;
  const r = Number(row.rate) || 0;
  return a * r;
}

export function computeGrandTotal(rows = []) {
  return rows.reduce((sum, row) => sum + computeAmount(row), 0);
}

export function formatINR(num) {
  const n = Number(num) || 0;
  return n.toLocaleString("en-IN");
}
