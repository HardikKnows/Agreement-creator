// src/Services/defaults.js
// Brand configuration, dropdown options and *suggestion* text.
//
// RULE FOR THIS FILE (legal document):
//   Nothing exported here may be silently written into the PDF.
//   Anything describing the building itself (dimensions, ratios, bonds,
//   materials, thicknesses, prices, timelines) is a SUGGESTION only: it is
//   shown in the UI as a placeholder or as a one-click "insert" that the
//   builder can edit, and it reaches the PDF only after the builder has
//   explicitly entered or selected it.
// Only company identity and mandatory legal/contractual boilerplate are
// printed without user input.

// ---- White-label brand ----------------------------------------------------
// Everything visual in the document derives from this block: swap it and the
// header, rules, accents, footer and app chrome all follow. Colours are plain
// hex so they can come from a tenant config without touching the renderer.
export const BRAND = {
  name: "BRICKMASON CONSTRUCTION",
  legalName: "BRICKMASON CONSTRUCTIONS",
  tagline: "BUILDING YOUR CITY, ONE AT A TIME",
  contact: "www.brickmason.in   |   +91 8400400048",
  // Tried in order; first one that loads is used, else a vector mark is drawn.
  logoFiles: ["/brickmason-logo-header.png", "/Brickmason_logo.png"],
  colors: {
    primary: "#2A8C80", // headings, accents, header geometry
    ink: "#12192C", // body / titles
    body: "#1A1F26",
    muted: "#6B7280", // secondary text
    rule: "#C2C8CC", // hairlines
    rowRule: "#E4E8EA", // specification row separators
    tint: "#E6F1EF", // soft heading band / table header
    accent: "#EB5426", // logo mark fallback
    danger: "#DC2626", // owner / contractor identification lines
    footerText: "#CCD6DF",
  },
};

export const AGREEMENT_TITLE = "CONSTRUCTION AGREEMENT";

// Kept for convenience / backwards compatibility with existing imports.
export const COMPANY_NAME = BRAND.name;
export const COMPANY_TAGLINE = BRAND.tagline;
export const COMPANY_CONTACT = BRAND.contact;

export const CONTRACTOR = {
  name: BRAND.legalName,
  addressLines: [
    "1st Floor Beside Jila Panchayat Campus Gate,",
    "Tikonia Chauraha,",
    "Sultanpur,",
    "Uttar Pradesh - 228001",
  ],
};

// ---- Scope of Work --------------------------------------------------------
// Material dropdown options (builder picks one).
export const SCOPE_OPTIONS = {
  cement: ["UltraTech", "ACC Gold", "Ambuja", "Shree Cement"],
  bricks: ["AVVAL", "Fly Ash", "First Quality"],
  steel: ["Kamdhenu", "Kay2", "TATA Tiscon", "JSW"],
  wood: ["Malaysian Sakhu", "Sagwan", "Teak"],
};

// The Scope of Work table is two columns: Scope of Work | Description.
// These four rows come from the material dropdowns; everything else is added
// by the builder as a named scope item.
export const SCOPE_MATERIALS = [
  { name: "cement", label: "Cement" },
  { name: "bricks", label: "Bricks / Blocks" },
  { name: "steel", label: "Steel", extra: "steelGrade" },
  { name: "wood", label: "Wood" },
];

// Suggested scope clauses. These are NOT printed automatically - the builder
// inserts the ones they want and can edit the text (blanks are deliberate so
// no dimension is ever assumed).
export const SCOPE_SUGGESTED_LINES = [
  "Earth work in excavations and back fill for foundations.",
  "Super structure PCC/RCC work for columns, beams and roof slabs, shuttering, and scaffolding.",
  "Plaster of inner walls & elevation.",
  "Height between floor to ceiling will be ____ for both the floors.",
  "All outer walls will be ____ in thickness below tie beam & ____ above tie beam.",
];

// Common masonry / construction methods offered as a datalist. Nothing is
// pre-selected - the builder types or picks the method actually being used.
export const CONSTRUCTION_METHOD_SUGGESTIONS = [
  "Rat Trap Bond",
  "English Bond",
  "Flemish Bond",
  "Stretcher Bond",
  "AAC Blocks",
  "Fly Ash Bricks",
  "Concrete Blocks",
  "Clay Bricks",
  "Solid Blocks",
];

// ---- Specification of Work ------------------------------------------------
// Single source of truth shared by the form and the PDF, so a section can
// never be labelled one way in the UI and another way in the document.
//   key    -> stable id used by formData.specificationChecks
//   title  -> heading in the UI and (upper-cased) in the PDF
//   fields -> rows printed as "Label | Value"
//   groups -> named sub-blocks inside a section (e.g. Below Tie Beam)
// Field shapes:
//   { name, label, hint }                 single input; hint is never printed
//   { label, inputs: [...], join }        several inputs joined into one row
//   { name, label, type: "notes" }        free text
//   { label, derive(d), source }          value entered in another step and
//                                         shown read-only here (no duplicate
//                                         data entry, still user-supplied)
export const SPEC_SECTIONS = [
  {
    key: "foundation",
    title: "Foundation Work",
    fields: [
      { label: "Cement", source: "Scope of Work", derive: (d) => material(d, "cement") },
      {
        label: "Steel",
        source: "Scope of Work / RCC Work",
        derive: (d) => [material(d, "steel"), value(d.steelGrade)].filter(Boolean).join(" "),
      },
      {
        label: "Excavation",
        join: " x ",
        inputs: [
          { name: "excavationLength", label: "Excavation Length", hint: "e.g. 4'" },
          { name: "excavationWidth", label: "Excavation Width", hint: "e.g. 4'" },
          { name: "excavationDepth", label: "Excavation Depth", hint: "e.g. 5'" },
        ],
      },
      { name: "foundationPcc", label: "PCC", hint: "e.g. 4 inch, 1:4:8" },
      { name: "foundationBackfilling", label: "Backfilling", hint: "e.g. Included" },
      { name: "foundationMatting", label: "Matting", hint: "e.g. 3'6\" x 3'6\"" },
      { name: "foundationBars", label: "Bars Used", hint: "e.g. As per drawing" },
      { name: "foundationMortar", label: "Mortar Ratio", hint: "e.g. 1:3:3" },
    ],
  },
  {
    key: "brickwork",
    title: "Brick Work",
    fields: [
      { label: "Brick Type", source: "Scope of Work", derive: (d) => material(d, "bricks") },
      {
        name: "brickConstructionMethod",
        label: "Construction Method",
        hint: "Only if applicable - e.g. English Bond",
        suggestions: CONSTRUCTION_METHOD_SUGGESTIONS,
      },
    ],
    groups: [
      {
        key: "below",
        title: "Below Tie Beam",
        fields: [
          { name: "belowTieBeamWallThickness", label: "Wall Thickness", hint: "e.g. 9 inch" },
          { name: "belowTieBeamMortar", label: "Mortar Ratio", hint: "e.g. 1:6" },
        ],
      },
      {
        key: "above",
        title: "Above Tie Beam",
        fields: [
          { name: "outerWallThickness", label: "Outer Wall Thickness", hint: "e.g. 4 inch" },
          { name: "innerWallThickness", label: "Inner Wall Thickness", hint: "e.g. 4 inch" },
          { name: "aboveTieBeamMortar", label: "Mortar Ratio", hint: "e.g. 1:4" },
        ],
      },
    ],
  },
  {
    key: "rcc",
    title: "RCC Work",
    fields: [
      { name: "concreteGrade", label: "Concrete Grade", hint: "e.g. M20" },
      { name: "steelGrade", label: "Steel Grade", hint: "e.g. FE 500" },
      { name: "roofSlab", label: "Roof Slab", hint: "e.g. 5 inch RCC slab" },
    ],
    groups: [
      {
        key: "tieBeam",
        title: "Tie Beam",
        fields: [
          { name: "tieBeamSize", label: "Size", hint: "e.g. 9\" x 9\"" },
          { name: "tieBeamBars", label: "No. of Bars", hint: "e.g. 6" },
          { name: "tieBeamBarSize", label: "Bars Used", hint: "e.g. 12mm" },
          { name: "tieBeamStirrups", label: "Stirrup Bars", hint: "e.g. 8mm" },
          { name: "tieBeamSpacing", label: "Spacing", hint: "e.g. 7 inch" },
          { name: "tieBeamMortar", label: "Mortar Ratio", hint: "e.g. 1:3:3" },
        ],
      },
      {
        key: "column",
        title: "Column Work",
        fields: [
          { name: "columnSize", label: "Size", hint: "e.g. 9\" x 9\"" },
          { name: "columnBars", label: "No. of Bars", hint: "e.g. 6" },
          { name: "columnBarSize", label: "Bars Used", hint: "e.g. 12mm" },
          { name: "columnStirrups", label: "Stirrup Bars", hint: "e.g. 8mm" },
          { name: "columnSpacing", label: "Spacing", hint: "e.g. 7 inch" },
          { name: "columnMortar", label: "Mortar Ratio", hint: "e.g. 1:3:3" },
        ],
      },
      {
        key: "slab",
        title: "Slab",
        fields: [
          { name: "slabMattingBars", label: "Matting Steel Bars", hint: "e.g. 8mm" },
          { name: "slabBeamBars", label: "Bars Used in Beam", hint: "e.g. 12mm" },
          { name: "slabBeamBarCount", label: "No. of Bars in Beam", hint: "e.g. 6" },
          { name: "slabSpacing", label: "Spacing in Matting", hint: "e.g. As per drawing" },
          { name: "slabMortar", label: "Mortar Ratio", hint: "e.g. 1:3:3" },
        ],
      },
    ],
  },
  {
    key: "woodwork",
    title: "Wood Work",
    fields: [
      { label: "Wood Type", source: "Scope of Work", derive: (d) => material(d, "wood") },
      { name: "doorFrame", label: "Door Frame", hint: "e.g. 5\" x 3\"" },
      { name: "windowFrame", label: "Window Frame", hint: "e.g. 4\" x 3\"" },
      { name: "shutterDetails", label: "Shutters", hint: "Only if applicable" },
    ],
  },
  {
    key: "plaster",
    title: "Plaster Work",
    fields: [
      { name: "internalPlaster", label: "Internal Plaster", hint: "e.g. 12mm, 1:5" },
      { name: "externalPlaster", label: "External Plaster", hint: "e.g. 15mm, 1:4" },
      { name: "plasterRatio", label: "Plaster Ratio", hint: "Only if applicable" },
    ],
  },
  {
    key: "general",
    title: "General Specifications",
    fields: [
      { name: "floorHeight", label: "Floor Height", hint: "e.g. 10'6\" floor to ceiling" },
      { name: "structuralWarrantyYears", label: "Structural Warranty", hint: "e.g. 5 years" },
    ],
    groups: [
      {
        key: "parapet",
        title: "Parapet Wall",
        fields: [
          { name: "parapetHeight", label: "Height", hint: "e.g. 3 ft." },
          { name: "parapetMortar", label: "Mortar Ratio", hint: "e.g. 1:5" },
        ],
      },
      {
        key: "mumty",
        title: "Mumty",
        fields: [{ name: "mumtyNotes", label: "Details", type: "notes" }],
      },
      {
        key: "septic",
        title: "Septic Tank",
        fields: [
          { name: "septicTankType", label: "Type", hint: "Only if applicable - e.g. RCC Circular" },
          { name: "septicTankCapacity", label: "Capacity", hint: "Only if applicable" },
          { name: "septicTankNotes", label: "Details", type: "notes" },
        ],
      },
      {
        key: "otherItems",
        title: "Other Items",
        fields: [{ name: "otherSpecItems", label: "Details", type: "notes" }],
      },
    ],
  },
];

// Suggested general specification clauses. Inserted only on request and fully
// editable afterwards - every ratio below must be confirmed by the builder.
export const SPEC_SUGGESTED_CLAUSES = [
  "Masonry work shall be of first quality brick with cement mortar ____ for the ____ wall.",
  "All RCC work such as columns, footings, beams, lintels and projections will be of mixture ____.",
  "Reinforcement steel shall be as per drawing.",
  "Shuttering work will be done with good quality wooden planks where required.",
];

// ---- Exclusions / Inclusions ----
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
  { key: "drainage", label: "Drainage & Waste Water Plumbing Work." },
  { key: "cpvc", label: "CPVC fittings for water supply." },
  { key: "electrical", label: "Electrical Work - Conduiting Work only." },
];

// ---- Client Consent predefined clauses (contractual; editable in the UI) ----
export const CLIENT_CONSENT = [
  { key: "access", label: "The Contractor will permit the owner to have access to the said work while the same are under construction & to inspect the same." },
  { key: "inspection", label: "If the Client is not satisfied with the progress or quality of work or materials, they may request an inspection. If the progress is deemed unsatisfactory by the company's report, the Client may terminate the contract by providing 15 days' notice and will cover the cost of completion from any payments due to the Contractor." },
  { key: "termination", label: "If the owner wishes to terminate the contract in between the period of agreement, shall pay the total cost of the existing project (provided by the contractor) with execution rate of 10% immediately." },
  { key: "possession", label: "The owner will not be entitled to take possession of the residential house until the entire amount is paid within the time stipulated herein above." },
  { key: "utilities", label: "Electricity and water shall be supplied by the CLIENT to the CONTRACTOR at no additional cost." },
  { key: "timelyPayment", label: "In the event any delay in payment beyond the agreed schedule, the 2% retention amount reserved for release upon project completion shall stand forfeited. The retained amount shall become immediately due and payable along with the outstanding payment(s) along with the outstanding payment(s) before further project execution." },
  { key: "earthFilling", label: "The Client will provide any required earth filling and submersible pump for the project." },
  { key: "mutualFaith", label: "The CLIENT and the CONTRACTOR agree to perform their respective duties under the contract in the spirit of mutual faith and good will. Disputes, if any, arising under the contract shall be subject to Jurisdiction of the Court." },
];

// ---- Contractor Consent ----
export const CONTRACTOR_CONSENT_INTRO =
  "We are pleased to confirm our consent to undertake the construction of your residence. As your selected contractor, we are committed to delivering high-quality workmanship & ensuring your vision is realized throughout the construction process.";

export const CONTRACTOR_CONSENT = [
  { key: "neighbourDamage", label: "The CONTRACTOR will be responsible for any damage resulting from the construction to any neighbor's property, road, water pipes, cables etc." },
  { key: "defectLiability", label: "The CONTRACTOR will have a defect liability period of one year from the date of completion which includes Structural Defect, Paint, Doors, Windows, Sanitary & Electrical Faults and will be done without any cost." },
  { key: "skilledLabour", label: "The CONTRACTOR shall employ skilled labors, staff and equipped manpower." },
  { key: "cctv", label: "The CONTRACTOR will install a 360-degree night vision camera on-site to provide 24/7 surveillance for the Owner as well as the Contractor." },
  { key: "timeline", label: "We anticipate that the project will commence on the agreed start date and is expected to be completed within the period agreed in writing between the parties. This timeline is subject to change due to any unforeseen circumstances." },
];

// ---- Terms of Payment: contractual notes (no figures) ----
export const PAYMENT_NOTES = [
  "Rate as agreed for the floor(s) covered by this agreement. Any further expansion of area would be charged as agreed upon before start of the work.",
  "Payment shall be done in construction linked installments as set out in the schedule below. Payment should be cleared within seven days of notice by the CONTRACTOR to the CLIENT.",
  "Any major changes on the site will be payable by the client at that moment for that specific work.",
  "For immediate working out, approximate structured area assumed from preliminary drawing supplied by the ARCHITECT to the CONTRACTOR.",
  "If the payment is processed through the bank loan based on work progress, then the amount provided by the bank will be paid to the contractor immediately.",
];

export const PAYMENT_NOTE_FOOTER =
  "NOTE: The value of the materials provided by the client at the project site shall be adjusted and deducted from the total amount agreed upon in the signed project agreement.";

export const SIGNATURE_ACKNOWLEDGEMENT =
  "By signing below, I acknowledge that I have read, understood, and consent to the above checklist and the lawful procedure.";

// Suggested milestone schedule. NOT applied automatically - the builder loads
// it explicitly from the Payment Milestones step and can edit every row.
export const SUGGESTED_MILESTONES = [
  { percentage: "5", description: "Upon signing the agreement." },
  { percentage: "25", description: "Upon completion of the P.C.C. (Plain Cement Concrete) work." },
  { percentage: "20", description: "After casting of tie beam." },
  { percentage: "25", description: "Before the shuttering of the Ground floor slab." },
  { percentage: "15", description: "Before ground floor plaster & Conduiting work." },
  { percentage: "8", description: "To initiate Parapet, Mumti work." },
  { percentage: "2", description: "Upon completion of the work." },
];

// ---- Registration: work type checkboxes ----
export const WORK_TYPES = [
  "New Construction",
  "Renovation",
  "Plan & Designing",
  "Interior",
  "Supervision & Consultation",
];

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

// ---- Attachment "Insert After Page" dropdown ----
// value === "end" appends at the very end; numbers insert after that
// generated agreement page.
export const ATTACHMENT_AFTER_OPTIONS = [
  { value: "end", label: "End of Agreement" },
  ...Array.from({ length: 13 }, (_, i) => ({ value: i + 1, label: `After Page ${i + 1}` })),
];

// Attachment kinds offered in the UI. The label is printed above the drawing.
export const ATTACHMENT_KINDS = [
  "Floor Plan",
  "Elevation",
  "Structural Drawing",
  "Site Plan",
  "Other Drawing",
];

export const ATTACHMENT_ACCEPT = "application/pdf,image/png,image/jpeg";

// Helpers --------------------------------------------------------------

// Trimmed string, or "" for null/undefined/blank. Used everywhere the PDF
// decides whether the builder actually supplied a value.
export function value(v) {
  return typeof v === "string" ? v.trim() : v === 0 || v ? String(v).trim() : "";
}

// Selected material, or "" when the builder has not chosen one.
export function material(formData, name) {
  return formData[name] === "Other" ? value(formData[`${name}Other`]) : value(formData[name]);
}

// The two-column Scope of Work table: material selections first, then every
// scope item the builder added. Blank rows are dropped.
export function scopeTableRows(d = {}) {
  const rows = [];
  SCOPE_MATERIALS.forEach((m) => {
    const description = [material(d, m.name), m.extra ? value(d[m.extra]) : ""]
      .filter(Boolean)
      .join(" ");
    if (description) rows.push({ scope: m.label, description });
  });
  (d.scopeItems || []).forEach((item) => {
    const scope = value(item.scope);
    const description = value(item.description);
    if (scope || description) rows.push({ scope, description });
  });
  return rows;
}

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
