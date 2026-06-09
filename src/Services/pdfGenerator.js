// src/Services/pdfGenerator.js
// Builds the BrickMason agreement with pdf-lib (pages 5-13 of the template),
// then appends the user's uploaded floor-plan PDF.
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import {
  CONTRACTOR,
  SCOPE_STATIC_LINES,
  SPEC_STATIC,
  EXCLUSIONS,
  INCLUSIONS,
  CLIENT_CONSENT,
  CONTRACTOR_CONSENT,
  CONTRACTOR_CONSENT_INTRO,
  PAYMENT_NOTES,
  PAYMENT_NOTE_FOOTER,
  computeAmount,
  computeGrandTotal,
} from "./defaults";

const A4 = [595.28, 841.89];
const MARGIN = 50;
const TEAL = rgb(0.165, 0.55, 0.502);
const NAVY = rgb(0.07, 0.1, 0.17);
const DARK = rgb(0.1, 0.12, 0.15);
const GREY = rgb(0.42, 0.45, 0.5);
const RED = rgb(0.86, 0.15, 0.15);

// WinAnsi-safe text (rupee sign & smart punctuation are not all encodable).
function safe(str) {
  return String(str ?? "")
    .replace(/₹/g, "Rs.")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-");
}

function inr(num) {
  return "Rs. " + (Number(num) || 0).toLocaleString("en-IN");
}

function formatDate(value) {
  if (!value) return "____________";
  // value is yyyy-mm-dd from <input type=date>
  const parts = String(value).split("-");
  if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
  return value;
}

class Builder {
  constructor(doc, fonts) {
    this.doc = doc;
    this.font = fonts.regular;
    this.bold = fonts.bold;
    this.contentWidth = A4[0] - MARGIN * 2;
    this.newPage();
  }

  newPage() {
    this.page = this.doc.addPage(A4);
    // Header band
    this.page.drawRectangle({ x: 0, y: A4[1] - 60, width: A4[0], height: 60, color: TEAL });
    this.page.drawText("BRICKMASON CONSTRUCTION", {
      x: MARGIN, y: A4[1] - 32, size: 16, font: this.bold, color: rgb(1, 1, 1),
    });
    this.page.drawText("BUILDING YOUR CITY, ONE AT A TIME", {
      x: MARGIN, y: A4[1] - 48, size: 8, font: this.bold, color: rgb(0.9, 0.96, 0.94),
    });
    // Footer band
    this.page.drawRectangle({ x: 0, y: 0, width: A4[0], height: 24, color: NAVY });
    this.y = A4[1] - 90;
  }

  ensure(h) {
    if (this.y - h < 50) this.newPage();
  }

  wrap(text, font, size, maxWidth) {
    const words = safe(text).split(/\s+/);
    const lines = [];
    let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (font.widthOfTextAtSize(test, size) > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  // Generic paragraph at x = MARGIN + indent.
  text(str, opts = {}) {
    const { size = 11, font = this.font, color = DARK, indent = 0, gap = 4, hang = 0 } = opts;
    const maxWidth = this.contentWidth - indent;
    const lines = this.wrap(str, font, size, maxWidth);
    lines.forEach((ln, i) => {
      this.ensure(size + 2);
      this.page.drawText(ln, {
        x: MARGIN + indent + (i > 0 ? hang : 0),
        y: this.y,
        size,
        font,
        color,
      });
      this.y -= size + 2;
    });
    this.y -= gap;
  }

  sectionTitle(str) {
    this.ensure(34);
    this.page.drawText(safe(str), { x: MARGIN, y: this.y, size: 16, font: this.bold, color: TEAL });
    this.y -= 8;
    this.page.drawLine({
      start: { x: MARGIN, y: this.y },
      end: { x: A4[0] - MARGIN, y: this.y },
      thickness: 1,
      color: TEAL,
    });
    this.y -= 18;
  }

  subTitle(str) {
    this.ensure(20);
    this.page.drawText(safe(str), { x: MARGIN, y: this.y, size: 12, font: this.bold, color: TEAL });
    this.y -= 16;
  }

  bullet(str, color = DARK) {
    const size = 11;
    const lines = this.wrap(str, this.font, size, this.contentWidth - 16);
    lines.forEach((ln, i) => {
      this.ensure(size + 2);
      if (i === 0) {
        this.page.drawText("-", { x: MARGIN, y: this.y, size, font: this.bold, color: TEAL });
      }
      this.page.drawText(ln, { x: MARGIN + 14, y: this.y, size, font: this.font, color });
      this.y -= size + 3;
    });
    this.y -= 2;
  }

  keyVal(label, value) {
    const size = 11;
    const labelText = safe(label) + ": ";
    this.ensure(size + 4);
    const labelWidth = this.bold.widthOfTextAtSize(labelText, size);
    this.page.drawText(labelText, { x: MARGIN + 14, y: this.y, size, font: this.bold, color: DARK });
    const valLines = this.wrap(value || "-", this.font, size, this.contentWidth - 14 - labelWidth);
    valLines.forEach((ln, i) => {
      if (i === 0) {
        this.page.drawText(ln, { x: MARGIN + 14 + labelWidth, y: this.y, size, font: this.font, color: DARK });
      } else {
        this.y -= size + 2;
        this.ensure(size + 2);
        this.page.drawText(ln, { x: MARGIN + 14 + labelWidth, y: this.y, size, font: this.font, color: DARK });
      }
    });
    this.y -= size + 4;
  }

  gap(h = 8) {
    this.y -= h;
  }
}

// ---- Section renderers -------------------------------------------------

function material(formData, name) {
  return formData[name] === "Other" ? formData[`${name}Other`] || "Other" : formData[name] || "____";
}

function renderAgreement(b, d) {
  const ownerName = `${d.firstName || ""} ${d.lastName || ""}`.trim() || "____________";
  const ownerAddr = [d.address, d.city, d.state, d.zipCode].filter(Boolean).join(", ") || "____________";

  // PAGE 5 — Terms of Agreement
  b.sectionTitle("TERMS OF AGREEMENT");
  b.text(`This Construction Agreement is made and entered into on ${formatDate(d.registrationDate)} by and between:`, { font: b.bold });
  b.text(`OWNER: ${ownerName}`, { color: RED, font: b.bold, gap: 1 });
  b.text(`${d.identityType || "ID"} No. - ${d.identityNumber || "____________"}`, { color: RED, gap: 1 });
  b.text(ownerAddr);
  b.text("AND", { font: b.bold });
  b.text(`CONTRACTOR: ${CONTRACTOR.name}`, { color: RED, font: b.bold, gap: 1 });
  b.text(CONTRACTOR.addressLines.join(" "));
  b.gap(6);
  b.subTitle("Project Description");
  b.text("The Contractor agrees to perform the construction work described as follows:");
  b.keyVal("Total Plot area", d.plotArea ? `${d.plotArea} sq. ft.` : "____________");
  b.keyVal("Covered area", d.coveredArea ? `${d.coveredArea} sq. ft. (approx)` : "____________");
  b.keyVal("Facing of the Plot", d.plotFacing || "____");
  b.keyVal("Type of Construction", d.constructionType || "____");
  b.keyVal("Address", d.projectAddress || "____________");

  // PAGE 6 — Scope of Work
  b.newPage();
  b.sectionTitle("SCOPE OF WORK");
  b.text("This covers the basic building structure involving use of:");
  b.bullet(`Cement - ${material(d, "cement")} (For Masonry & Slab Work).`);
  b.bullet(`Good quality bricks - ${material(d, "bricks")}.`);
  b.bullet(`ISI steel - ${material(d, "steel")} (FE 500) (Subject to Availability).`);
  b.bullet(`Wooden frames will be of ${material(d, "wood")}. (Size - 5/3)`);
  SCOPE_STATIC_LINES.forEach((line) => b.bullet(line));
  b.bullet(`Structural Warranty up to ${d.structuralWarrantyYears || "1"} Year(s).`);

  // PAGE 7-8 — Specification of Work
  b.newPage();
  b.sectionTitle("SPECIFICATION OF WORK");
  SPEC_STATIC.intro.forEach((p) => b.text(p, { gap: 2 }));
  b.gap(4);

  b.subTitle("FOUNDATION WORK");
  b.keyVal("Excavation", `${d.excavationLength || ""} x ${d.excavationWidth || ""} x ${d.excavationDepth || ""}`);
  b.keyVal("Matting", d.foundationMatting);
  b.keyVal("Bars used", "As per Drawing");
  b.keyVal("Mortar", d.foundationMortar);
  b.gap(2);

  b.subTitle("TIE BEAM");
  b.keyVal("Size", d.tieBeamSize);
  b.keyVal("No. of bars", d.tieBeamBars);
  b.keyVal("Bars used", d.tieBeamBarSize);
  b.keyVal("Stirrups bars", d.tieBeamStirrups);
  b.keyVal("Spacing", d.tieBeamSpacing);
  b.keyVal("Mortar", d.tieBeamMortar);
  b.gap(2);

  b.subTitle("COLUMN WORK");
  b.keyVal("Size", d.columnSize);
  b.keyVal("No. of bars", d.columnBars);
  b.keyVal("Bars used", d.columnBarSize);
  b.keyVal("Stirrups bars", d.columnStirrups);
  b.keyVal("Spacing", d.columnSpacing);
  b.keyVal("Mortar", d.columnMortar);
  b.gap(2);

  b.subTitle("SLAB DETAILS");
  b.keyVal("Matting Steel Bars", d.slabMattingBars);
  b.keyVal("Bar Used In Beam", d.slabBeamBars);
  b.keyVal("No. of Bars used in Beam", d.slabBeamBarCount);
  b.keyVal("Spacing in Matting", d.slabSpacing);
  b.keyVal("Mortar Ratio", d.slabMortar);
  b.gap(2);

  b.subTitle("PARAPET WALL");
  b.keyVal("Height", d.parapetHeight);
  b.keyVal("Mortar Ratio", d.parapetMortar);
  b.gap(4);

  b.text(SPEC_STATIC.mumti, { gap: 4 });
  b.text(SPEC_STATIC.septic, { gap: 4 });
  b.text(SPEC_STATIC.ratTrap, { gap: 4 });

  // PAGE 9 — Exclusions / Inclusions
  b.newPage();
  b.sectionTitle("EXCLUSIONS");
  renderChecked(b, EXCLUSIONS, d.exclusions);
  b.gap(8);
  b.sectionTitle("INCLUSIONS");
  renderChecked(b, INCLUSIONS, d.inclusions);

  // PAGE 10 — Client Consent
  b.newPage();
  b.sectionTitle("CLIENT'S CONSENT");
  renderChecked(b, CLIENT_CONSENT, d.clientConsentChecks);
  (d.clientConsentCustom || []).filter((t) => t && t.trim()).forEach((t) => b.bullet(t));

  // PAGE 11 — Contractor Consent
  b.newPage();
  b.sectionTitle("CONTRACTOR'S CONSENT");
  b.text(CONTRACTOR_CONSENT_INTRO, { gap: 6 });
  renderChecked(b, CONTRACTOR_CONSENT, d.contractorConsentChecks);
  (d.contractorConsentCustom || []).filter((t) => t && t.trim()).forEach((t) => b.bullet(t));

  // PAGE 12 — Terms of Payment
  b.newPage();
  b.sectionTitle("TERMS OF PAYMENT");
  PAYMENT_NOTES.forEach((n, i) => b.text(`${i + 1}. ${n}`, { gap: 3 }));
  b.gap(4);
  renderPaymentTable(b, d.paymentRows || []);
  b.gap(6);
  b.text(PAYMENT_NOTE_FOOTER, { size: 10, color: GREY });

  // PAGE 13 — Payment Milestones
  b.newPage();
  b.sectionTitle("PAYMENT MILESTONES");
  const grandTotal = computeGrandTotal(d.paymentRows || []);
  (d.milestones || []).forEach((m) => {
    const amt = (grandTotal * (Number(m.percentage) || 0)) / 100;
    b.bullet(`${m.percentage || 0}% - ${m.description || ""}  (${inr(amt)})`);
  });
  b.gap(8);
  b.text("This payment structure ensures that funds are released as specific milestones are met, providing a clear and transparent basis for progress payments throughout the duration of the project.", { font: b.bold });

  // Signature block
  b.gap(30);
  b.ensure(60);
  b.page.drawLine({ start: { x: MARGIN, y: b.y }, end: { x: MARGIN + 180, y: b.y }, thickness: 0.8, color: DARK });
  b.page.drawLine({ start: { x: A4[0] - MARGIN - 180, y: b.y }, end: { x: A4[0] - MARGIN, y: b.y }, thickness: 0.8, color: DARK });
  b.y -= 14;
  b.page.drawText("Client's Signature", { x: MARGIN, y: b.y, size: 11, font: b.bold, color: DARK });
  b.page.drawText("Advisor Signature", { x: A4[0] - MARGIN - 180, y: b.y, size: 11, font: b.bold, color: DARK });
}

function renderChecked(b, items, map) {
  items.forEach((item) => {
    const map2 = map || {};
    const checked = map2[item.key] === undefined ? true : map2[item.key];
    if (checked) b.bullet(item.label);
  });
}

function renderPaymentTable(b, rows) {
  const cols = [
    { label: "S.No", w: 40 },
    { label: "Scope of Work", w: 235 },
    { label: "Area", w: 60 },
    { label: "Rate", w: 60 },
    { label: "Amount", w: b.contentWidth - 40 - 235 - 60 - 60 },
  ];
  const rowH = 20;

  const drawRow = (cells, isHeader) => {
    b.ensure(rowH + 2);
    let x = MARGIN;
    const yTop = b.y;
    cols.forEach((c, i) => {
      b.page.drawRectangle({
        x, y: yTop - rowH, width: c.w, height: rowH,
        borderColor: rgb(0.7, 0.7, 0.7), borderWidth: 0.7,
        color: isHeader ? rgb(0.93, 0.96, 0.95) : undefined,
      });
      const txt = safe(String(cells[i] ?? ""));
      const font = isHeader ? b.bold : b.font;
      // clip-ish: truncate long scope text to fit
      let display = txt;
      if (font.widthOfTextAtSize(display, 9) > c.w - 6) {
        while (font.widthOfTextAtSize(display + "..", 9) > c.w - 6 && display.length > 1) {
          display = display.slice(0, -1);
        }
        display += "..";
      }
      b.page.drawText(display, { x: x + 3, y: yTop - 14, size: 9, font, color: DARK });
      x += c.w;
    });
    b.y -= rowH;
  };

  drawRow(cols.map((c) => c.label), true);
  let total = 0;
  rows.forEach((row, i) => {
    const amt = computeAmount(row);
    total += amt;
    drawRow([i + 1, row.scope, row.area, row.rate, amt ? amt.toLocaleString("en-IN") : ""], false);
  });
  drawRow(["", "", "", "TOTAL", total.toLocaleString("en-IN")], true);
}

// ---- Public API --------------------------------------------------------

export async function generateAgreementPdf(formData) {
  const doc = await PDFDocument.create();
  const fonts = {
    regular: await doc.embedFont(StandardFonts.Helvetica),
    bold: await doc.embedFont(StandardFonts.HelveticaBold),
  };

  const b = new Builder(doc, fonts);
  renderAgreement(b, formData);

  // Append uploaded floor-plan PDF pages at the very end.
  if (formData.floorPlanFile) {
    try {
      const bytes = await formData.floorPlanFile.arrayBuffer();
      const fpDoc = await PDFDocument.load(bytes);
      const pages = await doc.copyPages(fpDoc, fpDoc.getPageIndices());
      pages.forEach((p) => doc.addPage(p));
    } catch (e) {
      console.error("Failed to merge floor plan PDF:", e);
      throw new Error("Could not merge the uploaded floor plan PDF. Make sure it is a valid PDF file.");
    }
  }

  return doc.save();
}

export function downloadPdf(bytes, filename = "BrickMason-Agreement.pdf") {
  const blob = new Blob([bytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
