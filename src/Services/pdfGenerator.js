// src/Services/pdfGenerator.js
// Builds the BrickMason agreement with pdf-lib:
//   page 1  -> Registration page (laid out like the original form)
//   pages 2+ -> Terms / Scope / Specs / Inclusions / Consents / Payment / Milestones
// Then merges user-uploaded PDFs at chosen positions. Header/footer + "Page X of Y"
// are stamped on agreement pages only (never on external PDFs).
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import {
  CONTRACTOR,
  COMPANY_CONTACT,
  WORK_TYPES,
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
const HEADER_H = 115;
const FOOTER_H = 40;
const BOTTOM_LIMIT = 140; // keep content clear of the footer band

const TEAL = rgb(0.165, 0.55, 0.502);
const TEAL_SOFT = rgb(0.9, 0.95, 0.94);
const NAVY = rgb(0.07, 0.1, 0.17);
const DARK = rgb(0.1, 0.12, 0.15);
const GREY = rgb(0.42, 0.45, 0.5);
const RED = rgb(0.86, 0.15, 0.15);
const ORANGE = rgb(0.92, 0.33, 0.16);
const LINE = rgb(0.6, 0.6, 0.6);
const WHITE = rgb(1, 1, 1);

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
  const parts = String(value).split("-");
  if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
  return value;
}

// Brand mark: stacked offset bars (echoes the BrickMason logo) on a white tile.
function drawLogo(page, x, yBottom) {
  page.drawRectangle({ x, y: yBottom, width: 34, height: 34, color: WHITE });
  const barW = 18, barH = 5, gap = 3.5;
  for (let i = 0; i < 3; i++) {
    page.drawRectangle({
      x: x + 6 + (i % 2 === 0 ? 0 : 4),
      y: yBottom + 7 + i * (barH + gap),
      width: barW,
      height: barH,
      color: ORANGE,
    });
  }
}

function drawCheckbox(page, x, y, size, checked) {
  page.drawRectangle({ x, y, width: size, height: size, borderColor: DARK, borderWidth: 1, color: checked ? TEAL : WHITE });
  if (checked) {
    page.drawLine({ start: { x: x + 2.5, y: y + size * 0.5 }, end: { x: x + size * 0.42, y: y + 2.5 }, thickness: 1.4, color: WHITE });
    page.drawLine({ start: { x: x + size * 0.42, y: y + 2.5 }, end: { x: x + size - 2, y: y + size - 2.5 }, thickness: 1.4, color: WHITE });
  }
}

class Builder {
  constructor(doc, fonts) {
    this.doc = doc;
    this.font = fonts.regular;
    this.bold = fonts.bold;
    this.logo = fonts.logo || null; // embedded PNG (or null -> vector fallback)
    this.contentWidth = A4[0] - MARGIN * 2;
    this.page = null;
    this.y = 0;
  }
  checkboxBullet(str, color = DARK) {
    const size = 13.5;
    const lines = this.wrap(str, this.font, size, this.contentWidth - 24);
    lines.forEach((ln, i) => {
      this.ensure(size + 8);
      if (i === 0) {
        drawCheckbox(this.page, MARGIN + 2, this.y + 1, 12, false);
      }
      this.page.drawText(ln, {
        x: MARGIN + 20,
        y: this.y,
        size,
        font: this.font,
        color,
      });
      this.y -= size + 8;
    });
    this.y -= 3;
  }

  newPage(showSignature = true) {
    this.page = this.doc.addPage(A4);
    this.drawChrome(this.page, showSignature);
    this.y = A4[1] - HEADER_H - 30;
  }

  // Clean white header: BrickMason logo top-left, brand text, teal accent block
  // on the right + teal bottom rule. Footer band + contact. Page number is
  // stamped later (once the total page count is known).
  drawChrome(page, showSignature = true) {
    const top = A4[1];
    // Teal accent block on the far right (echoes the original header).
    page.drawRectangle({
      x: A4[0] - 140,
      y: top - HEADER_H,
      width: 140,
      height: HEADER_H,
      color: TEAL,
    });
    page.drawRectangle({
      x: A4[0] - 100,
      y: top - HEADER_H + 15,
      width: 60,
      height: 60,
      color: rgb(0.9, 1, 0.98),
      opacity: 0.3,
    });
    page.drawRectangle({
      x: A4[0] - 70,
      y: top - HEADER_H + 30,
      width: 50,
      height: 50,
      color: rgb(0.9, 1, 0.98),
      opacity: 0.25,
    });
    // Logo top-left (embedded image if available, else vector mark).
    let textX = MARGIN + 44;
    if (this.logo) {
      const h = 160;
      const w = h * (this.logo.width / this.logo.height);
      page.drawImage(this.logo, {
        x: MARGIN - 60,
        y: top - HEADER_H ,
        width: w,
        height: h,
      });
      textX = MARGIN + w - 70;
    } else {
      drawLogo(page, MARGIN, top - HEADER_H + 13);
    }
    page.drawText("BRICKMASON CONSTRUCTION", { x: textX, y: top - 28, size: 20, font: this.bold, color: NAVY });
    page.drawText("BUILDING YOUR CITY, ONE AT A TIME", { x: textX, y: top - 52, size: 11, font: this.bold, color: TEAL });
    // Teal bottom rule separating header from content.
    page.drawRectangle({ x: 0, y: top - HEADER_H - 2, width: A4[0], height: 2, color: TEAL });
    // Signature section above footer (appears on every agreement page)
    if (showSignature) {
      const sigY = FOOTER_H + 92;

      page.drawText("Signature", {
        x: MARGIN,
        y: sigY,
        size: 11,
        font: this.bold,
        color: RED,
      });

      page.drawLine({
        start: { x: MARGIN + 60, y: sigY + 5 },
        end: { x: A4[0] - MARGIN, y: sigY + 5 },
        thickness: 0.8,
        color: LINE,
      });

      page.drawText(
        "By signing below, I acknowledge that I have read, understood, and consent to the above checklist and the lawful procedure.",
        {
          x: MARGIN,
          y: sigY - 20,
          size: 9,
          font: this.font,
          color: DARK,
          maxWidth: this.contentWidth,
          lineHeight: 12,
        }
      );

      page.drawText("Client's Signature:", {
        x: MARGIN,
        y: sigY - 55,
        size: 10,
        font: this.bold,
        color: DARK,
      });

      page.drawText("Advisor's Signature:", {
        x: A4[0] / 2 + 10,
        y: sigY - 55,
        size: 10,
        font: this.bold,
        color: DARK,
      });

      page.drawText("Date:", {
        x: MARGIN,
        y: sigY - 78,
        size: 9,
        font: this.font,
        color: DARK,
      });

      page.drawText("Date:", {
        x: A4[0] / 2 + 10,
        y: sigY - 78,
        size: 9,
        font: this.font,
        color: DARK,
      });
    }
    // Footer band + contact.
    page.drawRectangle({ x: 0, y: 0, width: A4[0], height: FOOTER_H, color: NAVY });
    page.drawText(safe(`BRICKMASON CONSTRUCTION   |   ${COMPANY_CONTACT}`), {
      x: MARGIN, y: 14, size: 9, font: this.font, color: rgb(0.8, 0.84, 0.88),
    });
  }

  ensure(h) {
    if (this.y - h < BOTTOM_LIMIT) this.newPage();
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

  text(str, opts = {}) {
    const { size = 14, font = this.font, color = DARK, indent = 0, gap = 8 } = opts;
    const maxWidth = this.contentWidth - indent;
    const lines = this.wrap(str, font, size, maxWidth);
    lines.forEach((ln) => {
      this.ensure(size + 8);
      this.page.drawText(ln, { x: MARGIN + indent, y: this.y, size, font, color });
      this.y -= size + 8;
    });
    this.y -= gap;
  }

  sectionTitle(str) {
    this.ensure(40);
    // soft band behind the heading for a more finished look
    this.page.drawRectangle({ x: MARGIN - 6, y: this.y - 6, width: this.contentWidth + 12, height: 26, color: TEAL_SOFT });
    this.page.drawText(safe(str), { x: MARGIN, y: this.y, size: 19, font: this.bold, color: TEAL });
    this.y -= 14;
    this.page.drawLine({ start: { x: MARGIN, y: this.y }, end: { x: A4[0] - MARGIN, y: this.y }, thickness: 1.2, color: TEAL });
    this.y -= 20;
  }

  subTitle(str) {
    this.ensure(22);
    this.page.drawText(safe(str), { x: MARGIN, y: this.y, size: 15, font: this.bold, color: NAVY });
    this.y -= 8;
    this.page.drawLine({ start: { x: MARGIN, y: this.y }, end: { x: MARGIN + 120, y: this.y }, thickness: 0.6, color: rgb(0.8, 0.85, 0.84) });
    this.y -= 12;
  }

  bullet(str, color = DARK) {
    const size = 14;
    const lines = this.wrap(str, this.font, size, this.contentWidth - 20);
    lines.forEach((ln, i) => {
      this.ensure(size + 8);
      if (i === 0) {
        this.page.drawCircle({ x: MARGIN + 4, y: this.y + 3.5, size: 2, color: TEAL });
      }
      this.page.drawText(ln, { x: MARGIN + 16, y: this.y, size, font: this.font, color });
      this.y -= size + 8;
    });
    this.y -= 3;
  }

  keyVal(label, value) {
    const size = 13;
    const labelText = safe(label) + ": ";
    this.ensure(size + 5);
    const labelWidth = this.bold.widthOfTextAtSize(labelText, size);
    this.page.drawText(labelText, { x: MARGIN + 16, y: this.y, size, font: this.bold, color: DARK });
    const valLines = this.wrap(value || "-", this.font, size, this.contentWidth - 16 - labelWidth);
    valLines.forEach((ln, i) => {
      if (i > 0) {
        this.y -= size + 2;
        this.ensure(size + 2);
      }
      this.page.drawText(ln, { x: MARGIN + 16 + labelWidth, y: this.y, size, font: this.font, color: DARK });
    });
    this.y -= size + 10;
  }

  gap(h = 8) {
    this.y -= h;
  }
}

// ---- Generic bordered table -------------------------------------------

function drawTable(b, columns, rows) {
  const rowH = 22;
  const drawRow = (cells, style = {}) => {
    b.ensure(rowH + 2);
    let x = MARGIN;
    const yTop = b.y;
    columns.forEach((c, i) => {
      b.page.drawRectangle({
        x, y: yTop - rowH, width: c.w, height: rowH,
        borderColor: LINE, borderWidth: 0.8, color: style.fill,
      });
      let txt = safe(String(cells[i] ?? ""));
      const font = style.bold ? b.bold : b.font;
      const size = style.bold ? 11 : 10.5;
      if (font.widthOfTextAtSize(txt, size) > c.w - 8) {
        while (font.widthOfTextAtSize(txt + "..", size) > c.w - 8 && txt.length > 1) txt = txt.slice(0, -1);
        txt += "..";
      }
      let tx = x + 5;
      const tw = font.widthOfTextAtSize(txt, size);
      if (c.align === "right") tx = x + c.w - 5 - tw;
      else if (c.align === "center") tx = x + (c.w - tw) / 2;
      b.page.drawText(txt, { x: tx, y: yTop - 14.5, size, font, color: style.color || DARK });
      x += c.w;
    });
    b.y -= rowH;
  };
  drawRow(columns.map((c) => c.label), { bold: true, fill: TEAL_SOFT });
  rows.forEach((r) => drawRow(r.cells, { bold: r.bold, fill: r.fill }));
}

// ---- Registration page (page 1) ---------------------------------------

function renderRegistrationPage(b, d) {
  const p = b.page;
  const W = b.contentWidth;
  const labelW = 130;
  const rowH = 22, rowGap = 9;
  let y = A4[1] - HEADER_H - 35;

  const clip = (value, x, baseY, maxW, size = 10) => {
    let v = safe(value ?? "");
    while (b.font.widthOfTextAtSize(v, size) > maxW && v.length > 1) v = v.slice(0, -1);
    p.drawText(v, { x, y: baseY, size, font: b.font, color: DARK });
  };

  // Title
  p.drawText("REGISTRATION FORM", { x: MARGIN, y, size: 22, font: b.bold, color: NAVY });
  y -= 10;
  p.drawLine({ start: { x: MARGIN, y }, end: { x: MARGIN + W, y }, thickness: 1.5, color: TEAL });
  y -= 26;

  // Meta row: Date of Registration | Location
  const metaW = (W - 20) / 2;
  const meta = (label, value, x) => {
    p.drawText(label, { x, y, size: 8, font: b.bold, color: TEAL });
    p.drawRectangle({ x, y: y - 22, width: metaW, height: 18, borderColor: LINE, borderWidth: 0.8, color: rgb(0.99, 0.99, 0.99) });
    clip(value, x + 6, y - 17, metaW - 12);
  };
  meta("DATE OF REGISTRATION", formatDate(d.registrationDate), MARGIN);
  meta("LOCATION", d.location, MARGIN + metaW + 20);
  y -= 48;

  const sectionHead = (title) => {
    y -= 4;
    p.drawText(title, { x: MARGIN, y, size: 12, font: b.bold, color: TEAL });
    y -= 7;
    p.drawLine({ start: { x: MARGIN, y }, end: { x: MARGIN + W, y }, thickness: 0.8, color: rgb(0.8, 0.85, 0.84) });
    y -= 20;
  };

  const row = (label, value) => {
    p.drawText(safe(label), { x: MARGIN, y: y + 6, size: 9, font: b.bold, color: DARK });
    const bx = MARGIN + labelW, bw = W - labelW;
    p.drawRectangle({ x: bx, y, width: bw, height: rowH, borderColor: LINE, borderWidth: 0.8, color: rgb(0.995, 0.995, 0.995) });
    clip(value, bx + 6, y + 6, bw - 12);
    y -= rowH + rowGap;
  };

  const row2 = (l1, v1, l2, v2) => {
    const halfW = (W - 20) / 2, lw = 70;
    p.drawText(safe(l1), { x: MARGIN, y: y + 6, size: 9, font: b.bold, color: DARK });
    p.drawRectangle({ x: MARGIN + lw, y, width: halfW - lw, height: rowH, borderColor: LINE, borderWidth: 0.8, color: rgb(0.995, 0.995, 0.995) });
    clip(v1, MARGIN + lw + 6, y + 6, halfW - lw - 12);
    if (l2 != null) {
      const rx = MARGIN + halfW + 20;
      p.drawText(safe(l2), { x: rx, y: y + 6, size: 9, font: b.bold, color: DARK });
      p.drawRectangle({ x: rx + lw, y, width: halfW - lw, height: rowH, borderColor: LINE, borderWidth: 0.8, color: rgb(0.995, 0.995, 0.995) });
      clip(v2, rx + lw + 6, y + 6, halfW - lw - 12);
    }
    y -= rowH + rowGap;
  };

  // PERSONAL INFORMATION
  sectionHead("PERSONAL INFORMATION");
  row("First Name", d.firstName);
  row("Last Name", d.lastName);
  row("Date of Birth", d.dob ? formatDate(d.dob) : "");
  row("Email", d.email);
  // Gender (checkboxes)
  p.drawText("Gender", { x: MARGIN, y: y + 6, size: 9, font: b.bold, color: DARK });
  let gx = MARGIN + labelW;
  ["Male", "Female"].forEach((g) => {
    drawCheckbox(p, gx, y + 4, 12, d.gender === g);
    p.drawText(g, { x: gx + 18, y: y + 6, size: 10, font: b.font, color: DARK });
    gx += 90;
  });
  y -= rowH + rowGap;
  row("Phone Number", d.phone);
  row("Identity Type", d.identityType);
  row("Id No", d.identityNumber);
  row("Occupation", d.occupation);

  // ADDRESS DETAIL
  sectionHead("ADDRESS DETAIL");
  row("Present Address", d.address);
  row2("City", d.city, "State", d.state);
  row2("Zip Code", d.zipCode, null, null);

  // WORKING DETAIL
  sectionHead("WORKING DETAIL");
  const map = d.workTypes || {};
  let wx = MARGIN, wy = y;
  WORK_TYPES.forEach((t) => {
    const tw = 16 + b.font.widthOfTextAtSize(t, 10) + 22;
    if (wx + tw > MARGIN + W) { wx = MARGIN; wy -= 24; }
    drawCheckbox(p, wx, wy - 2, 12, !!map[t]);
    p.drawText(t, { x: wx + 16, y: wy, size: 10, font: b.font, color: DARK });
    wx += tw;
  });
}

// ---- Agreement body ----------------------------------------------------

function material(formData, name) {
  return formData[name] === "Other" ? formData[`${name}Other`] || "Other" : formData[name] || "____";
}

function renderAgreement(b, d) {
  const ownerName = `${d.firstName || ""} ${d.lastName || ""}`.trim() || "____________";
  const ownerAddr = [d.address, d.city, d.state, d.zipCode].filter(Boolean).join(", ") || "____________";

  // PAGE 1 — Registration (header/footer but NO signatures)
  b.newPage(false);
  renderRegistrationPage(b, d);

  // Start agreement pages (with signatures enabled)
  b.newPage(true);

  // PAGE 2 — Terms of Agreement
  b.sectionTitle("TERMS OF AGREEMENT");
  b.text(`This Construction Agreement is made and entered into on ${formatDate(d.registrationDate)} by and between:`, { font: b.bold });
  b.text(`OWNER: ${ownerName}`, { color: RED, font: b.bold, gap: 1 });
  b.text(`${d.identityType || "ID"} No. - ${d.identityNumber || "____________"}`, { color: RED, gap: 1 });
  b.text(ownerAddr);
  b.text("AND", { font: b.bold });
  b.text(`CONTRACTOR: ${CONTRACTOR.name}`, { color: RED, font: b.bold, gap: 1 });
  b.text(CONTRACTOR.addressLines.join(" "));
  b.gap(8);
  b.subTitle("Project Description");
  b.text("The Contractor agrees to perform the construction work described as follows:");
  b.keyVal("Total Plot area", d.plotArea ? `${d.plotArea} sq. ft.` : "____________");
  b.keyVal("Covered area", d.coveredArea ? `${d.coveredArea} sq. ft. (approx)` : "____________");
  b.keyVal("Facing of the Plot", d.plotFacing || "____");
  b.keyVal("Type of Construction", d.constructionType || "____");
  b.keyVal("Address", d.projectAddress || "____________");

  // PAGE 3 — Scope of Work
  b.newPage();
  b.sectionTitle("SCOPE OF WORK");
  b.text("This covers the basic building structure involving use of:");
  b.bullet(`Cement - ${material(d, "cement")} (For Masonry & Slab Work).`);
  b.bullet(`Good quality bricks - ${material(d, "bricks")}.`);
  b.bullet(`ISI steel - ${material(d, "steel")} (FE 500) (Subject to Availability).`);
  b.bullet(`Wooden frames will be of ${material(d, "wood")}. (Size - 5/3)`);
  SCOPE_STATIC_LINES.forEach((line) => b.bullet(line));
  b.bullet(`Structural Warranty up to ${d.structuralWarrantyYears || "1"} Year(s).`);

  // PAGE 4 — Specification of Work
  b.newPage();
  b.sectionTitle("SPECIFICATION OF WORK");
  SPEC_STATIC.intro.forEach((para) => b.text(para, { gap: 3 }));
  b.gap(4);

  b.subTitle("FOUNDATION WORK");
  b.keyVal("Excavation", `${d.excavationLength || ""} x ${d.excavationWidth || ""} x ${d.excavationDepth || ""}`);
  b.keyVal("Matting", d.foundationMatting);
  b.keyVal("Bars used", "As per Drawing");
  b.keyVal("Mortar", d.foundationMortar);
  b.gap(4);

  b.subTitle("TIE BEAM");
  b.keyVal("Size", d.tieBeamSize);
  b.keyVal("No. of bars", d.tieBeamBars);
  b.keyVal("Bars used", d.tieBeamBarSize);
  b.keyVal("Stirrups bars", d.tieBeamStirrups);
  b.keyVal("Spacing", d.tieBeamSpacing);
  b.keyVal("Mortar", d.tieBeamMortar);
  b.gap(4);

  b.subTitle("COLUMN WORK");
  b.keyVal("Size", d.columnSize);
  b.keyVal("No. of bars", d.columnBars);
  b.keyVal("Bars used", d.columnBarSize);
  b.keyVal("Stirrups bars", d.columnStirrups);
  b.keyVal("Spacing", d.columnSpacing);
  b.keyVal("Mortar", d.columnMortar);
  b.gap(4);

  b.subTitle("SLAB DETAILS");
  b.keyVal("Matting Steel Bars", d.slabMattingBars);
  b.keyVal("Bar Used In Beam", d.slabBeamBars);
  b.keyVal("No. of Bars used in Beam", d.slabBeamBarCount);
  b.keyVal("Spacing in Matting", d.slabSpacing);
  b.keyVal("Mortar Ratio", d.slabMortar);
  b.gap(4);

  if (d.specificationChecks?.["Parapet Wall"] ?? true) {
    b.subTitle("PARAPET WALL");
    b.keyVal("Height", d.parapetHeight);
    b.keyVal("Mortar Ratio", d.parapetMortar);
    b.gap(6);
  }

  if (d.specificationChecks?.["Plaster Work"] ?? true) {
    b.subTitle("PLASTER WORK");
    b.keyVal("Ratio", d.plasterRatio || "1:5 (1 Cement : 5 Coarse Sand)");
    b.gap(6);
  }

  if (d.specificationChecks?.["Below the Tie Beam (Brick Work with Rat-Trap Bond)"] ?? true) {
    b.subTitle("BELOW THE TIE BEAM (BRICK WORK WITH RAT-TRAP BOND)");
    b.keyVal("Wall", d.belowTieBeamWallThickness || "9 inches");
    b.keyVal("Mortar", d.belowTieBeamMortar || "1:5 (1 Cement : 5 Coarse Sand)");
    b.gap(6);
  }

  if (d.specificationChecks?.["Above the Tie Beam (Brick Work Rat-Trap Bond)"] ?? true) {
    b.subTitle("ABOVE THE TIE BEAM (BRICK WORK RAT-TRAP BOND)");
    b.keyVal("Outer Wall", d.outerWallThickness || "4 inches");
    b.keyVal("Inner Wall", d.innerWallThickness || "4 inches");
    b.keyVal("Mortar", d.aboveTieBeamMortar || "1:4 (1 Cement : 4 Coarse Sand)");
    b.gap(6);
  }

  if (d.specificationChecks?.["Mumty"] ?? true) {
    b.subTitle("MUMTY");
    b.text(d.mumtyNotes || SPEC_STATIC.mumti, { gap: 5 });
    b.gap(6);
  }

  if (d.specificationChecks?.["RCC Circular Septic Tank"] ?? true) {
    b.subTitle("RCC CIRCULAR SEPTIC TANK");
    b.text(d.septicTankNotes || SPEC_STATIC.septic, { gap: 5 });
    b.gap(6);
  }

  if (d.specificationChecks?.["Rat-Trap Bond Details"] ?? true) {
    b.subTitle("RAT-TRAP BOND DETAILS");
    b.text(SPEC_STATIC.ratTrap, { gap: 5 });
  }

  (d.customSpecifications || []).forEach((item) => {
    const enabled = d.customSpecificationChecks?.[item.id] ?? true;
    if (!enabled) return;
    b.subTitle(String(item.title || "CUSTOM SPECIFICATION").toUpperCase());
    const note = d[`customSpecNote_${item.id}`];
    if (note && note.trim()) {
      b.text(note, { gap: 5 });
    }
    b.gap(6);
  });

  // PAGE 5 — Exclusions / Inclusions
  b.newPage();
  b.sectionTitle("EXCLUSIONS");
  renderChecked(b, EXCLUSIONS, d.exclusions);
  renderCustom(b, d.exclusionsCustom);
  b.gap(10);
  b.sectionTitle("INCLUSIONS");
  renderChecked(b, INCLUSIONS, d.inclusions);
  renderCustom(b, d.inclusionsCustom);

  // PAGE 6 — Client Consent
  b.newPage();
  b.sectionTitle("CLIENT'S CONSENT");
  renderChecked(b, CLIENT_CONSENT, d.clientConsentChecks, true);
  renderCustom(b, d.clientConsentCustom, true);

  // PAGE 7 — Contractor Consent
  b.newPage();
  b.sectionTitle("CONTRACTOR'S CONSENT");
  b.text(CONTRACTOR_CONSENT_INTRO, { gap: 8 });
  renderChecked(b, CONTRACTOR_CONSENT, d.contractorConsentChecks, true);
  renderCustom(b, d.contractorConsentCustom, true);

  // PAGE 8 — Terms of Payment (table FIRST, then notes well below)
  b.newPage();
  b.sectionTitle("TERMS OF PAYMENT");
  renderPaymentTable(b, d.paymentRows || []);
  b.gap(38); // >= 30-40pt clearance below the table
  b.subTitle("Payment Notes");
  PAYMENT_NOTES.forEach((n, i) => b.text(`${i + 1}. ${n}`, { gap: 4 }));
  b.gap(4);
  b.text(PAYMENT_NOTE_FOOTER, { size: 10, color: GREY });

  // PAGE 9 — Payment Milestones
  b.newPage();
  b.sectionTitle("PAYMENT MILESTONES");
  const grandTotal = computeGrandTotal(d.paymentRows || []);
  const milestoneRows = (d.milestones || []).map((m) => ({
    cells: [
      `${m.percentage || 0}%`,
      m.description || "",
      inr((grandTotal * (Number(m.percentage) || 0)) / 100),
    ],
  }));
  const descW = b.contentWidth - 60 - 120;
  drawTable(
    b,
    [
      { label: "%", w: 60, align: "center" },
      { label: "Description", w: descW },
      { label: "Amount", w: 120, align: "right" },
    ],
    milestoneRows
  );
  b.gap(14);
  b.text(
    "This payment structure ensures that funds are released as specific milestones are met, providing a clear and transparent basis for progress payments throughout the duration of the project.",
    { font: b.bold }
  );
  // (Signature block removed; now appears in drawChrome on every page)
}

function renderChecked(b, items, map, useCheckboxes = false) {
  const m = map || {};

  items.forEach((item) => {
    const checked = m[item.key] === undefined ? true : m[item.key];

    if (checked) {
      if (useCheckboxes) {
        b.checkboxBullet(item.label);
      } else {
        b.bullet(item.label);
      }
    }
  });
}

function renderCustom(b, list, useCheckboxes = false) {
  (list || [])
    .filter((t) => t && t.trim())
    .forEach((t) => {
      if (useCheckboxes) {
        b.checkboxBullet(t);
      } else {
        b.bullet(t);
      }
    });
}
function renderPaymentTable(b, rows) {
  const scopeW = b.contentWidth - 40 - 65 - 65 - 95;
  const columns = [
    { label: "S.No", w: 40, align: "center" },
    { label: "Scope of Work", w: scopeW },
    { label: "Area", w: 65, align: "right" },
    { label: "Rate", w: 65, align: "right" },
    { label: "Amount", w: 95, align: "right" },
  ];
  let total = 0;
  const dataRows = rows.map((row, i) => {
    const amt = computeAmount(row);
    total += amt;
    return { cells: [i + 1, row.scope, row.area, row.rate, amt ? amt.toLocaleString("en-IN") : ""] };
  });
  dataRows.push({ cells: ["", "", "", "TOTAL", total.toLocaleString("en-IN")], bold: true, fill: TEAL_SOFT });
  drawTable(b, columns, dataRows);
}

// Stamp "Page X of Y" on every agreement page (over the footer band).
function stampPageNumbers(pages, font) {
  const total = pages.length;
  pages.forEach((page, i) => {
    const label = `Page ${i + 1} of ${total}`;
    const w = font.widthOfTextAtSize(label, 8);
    page.drawText(label, { x: A4[0] - MARGIN - w, y: 9, size: 8, font, color: WHITE });
  });
}

// Load the brand logo from /public and embed it (PNG). Returns null on any
// failure so generation still works with the vector fallback mark.
async function loadLogoImage(doc) {
  try {
    const url = (process.env.PUBLIC_URL || "") + "/Brickmason_logo.png";
    const res = await fetch(url);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    return await doc.embedPng(buf);
  } catch (e) {
    console.warn("BrickMason logo not embedded, using vector fallback:", e);
    return null;
  }
}

// ---- Public API --------------------------------------------------------

export async function generateAgreementPdf(formData) {
  // 1) Build the agreement document.
  const agreementDoc = await PDFDocument.create();
  const fonts = {
    regular: await agreementDoc.embedFont(StandardFonts.Helvetica),
    bold: await agreementDoc.embedFont(StandardFonts.HelveticaBold),
    logo: await loadLogoImage(agreementDoc),
  };
  const b = new Builder(agreementDoc, fonts);
  renderAgreement(b, formData);
  stampPageNumbers(agreementDoc.getPages(), fonts.bold);

  const agreementCount = agreementDoc.getPageCount();

  // 2) Collect attachments (new array + legacy single floorPlanFile).
  const atts = [...(formData.attachments || [])].filter((a) => a && a.file);
  if (formData.floorPlanFile) {
    atts.push({ file: formData.floorPlanFile, insertAfterPage: "end" });
  }

  // No attachments -> return the agreement as-is.
  if (atts.length === 0) return agreementDoc.save();

  // 3) Assemble a final document, inserting attachment pages at chosen spots.
  const finalDoc = await PDFDocument.create();
  const agreementPages = await finalDoc.copyPages(agreementDoc, agreementDoc.getPageIndices());

  for (const att of atts) {
    try {
      const bytes = await att.file.arrayBuffer();
      const src = await PDFDocument.load(bytes);
      att._pages = await finalDoc.copyPages(src, src.getPageIndices());
    } catch (e) {
      console.error("Failed to merge PDF:", e);
      throw new Error(`Could not merge "${att.file.name || "an attached PDF"}". Make sure it is a valid PDF file.`);
    }
  }

  const isEnd = (a) =>
    a.insertAfterPage === "end" ||
    (typeof a.insertAfterPage === "number" && a.insertAfterPage > agreementCount);

  agreementPages.forEach((page, i) => {
    finalDoc.addPage(page);
    const pageNum = i + 1;
    atts
      .filter((a) => a._pages && !isEnd(a) && a.insertAfterPage === pageNum)
      .forEach((a) => a._pages.forEach((p) => finalDoc.addPage(p)));
  });

  atts
    .filter((a) => a._pages && isEnd(a))
    .forEach((a) => a._pages.forEach((p) => finalDoc.addPage(p)));

  return finalDoc.save();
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
