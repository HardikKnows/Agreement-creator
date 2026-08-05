// src/Services/pdfGenerator.js
// Builds the agreement with pdf-lib:
//   page 1   -> Registration form
//   pages 2+ -> Terms / Scope / Specification / Inclusions / Consents / Payment
//   last     -> the single signature page
// Uploaded drawings (PDF or image) are placed on full agreement pages with the
// same header, footer and margins, and the whole document is numbered
// continuously at the very end.
//
// LEGAL RULE ENFORCED HERE: this file never supplies a construction value.
// Every specification, dimension, ratio, material, bond/method and figure is
// read from formData; blank input means the row - and, if the whole section is
// blank, the section itself - is omitted. The only text printed without user
// input is company identity and contractual boilerplate.
//
// WHITE LABEL: all colours, names and marks come from BRAND in defaults.js.
import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
import {
  BRAND,
  CONTRACTOR,
  AGREEMENT_TITLE,
  WORK_TYPES,
  SPEC_SECTIONS,
  EXCLUSIONS,
  INCLUSIONS,
  CLIENT_CONSENT,
  CONTRACTOR_CONSENT,
  CONTRACTOR_CONSENT_INTRO,
  PAYMENT_NOTES,
  PAYMENT_NOTE_FOOTER,
  SIGNATURE_ACKNOWLEDGEMENT,
  computeAmount,
  computeGrandTotal,
  scopeTableRows,
  value as val,
} from "./defaults";

// ---- Page geometry -----------------------------------------------------
const A4 = [595.28, 841.89];
const MARGIN = 50;
const HEADER_H = 115;
const FOOTER_H = 40;
const BOTTOM_LIMIT = 72; // lowest usable baseline (clear of the footer band)
const CONTENT_TOP = A4[1] - HEADER_H - 30;
const CONTENT_W = A4[0] - MARGIN * 2;
const USABLE_H = CONTENT_TOP - BOTTOM_LIMIT;

// ---- Specification layout ----------------------------------------------
const SPEC_LABEL_X = MARGIN + 8;
const SPEC_VALUE_X = MARGIN + 190;
const SPEC_LABEL_W = SPEC_VALUE_X - SPEC_LABEL_X - 12;
const SPEC_VALUE_W = A4[0] - MARGIN - SPEC_VALUE_X;
const SPEC_SIZE = 10.5;
const SPEC_LINE = 13.5;
const SPEC_ROW_PAD = 7;
const SPEC_HEAD_H = 28;
const SPEC_GROUP_H = 26;

// ---- Brand colours ------------------------------------------------------
function hex(value) {
  const h = String(value).replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

const C = {
  primary: hex(BRAND.colors.primary),
  ink: hex(BRAND.colors.ink),
  body: hex(BRAND.colors.body),
  muted: hex(BRAND.colors.muted),
  rule: hex(BRAND.colors.rule),
  rowRule: hex(BRAND.colors.rowRule),
  tint: hex(BRAND.colors.tint),
  accent: hex(BRAND.colors.accent),
  danger: hex(BRAND.colors.danger),
  footerText: hex(BRAND.colors.footerText),
  white: rgb(1, 1, 1),
};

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

// dd-mm-yyyy for display; empty input yields `blank` so callers can omit a row.
function formatDate(value, blank = "____________") {
  if (!val(value)) return blank;
  const parts = String(value).split("-");
  if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
  return String(value);
}

function fitSize(font, text, maxWidth, size, min = 5.5) {
  let s = size;
  while (s > min && font.widthOfTextAtSize(safe(text), s) > maxWidth) s -= 0.25;
  return s;
}

function ellipsize(font, text, size, maxWidth) {
  let t = safe(text);
  if (font.widthOfTextAtSize(t, size) <= maxWidth) return t;
  while (t.length > 1 && font.widthOfTextAtSize(t + "...", size) > maxWidth) t = t.slice(0, -1);
  return t + "...";
}

// Vector fallback brand mark: stacked offset bars.
function drawLogoMark(page, x, yBottom, h) {
  const barH = h * 0.22;
  const gap = h * 0.17;
  const barW = h * 0.85;
  for (let i = 0; i < 3; i++) {
    page.drawRectangle({
      x: x + (i % 2 === 0 ? 0 : barW * 0.16),
      y: yBottom + i * (barH + gap),
      width: barW,
      height: barH,
      color: C.accent,
    });
  }
  return barW * 1.16;
}

function drawCheckbox(page, x, y, size, checked) {
  page.drawRectangle({ x, y, width: size, height: size, borderColor: C.ink, borderWidth: 0.9, color: checked ? C.primary : C.white });
  if (checked) {
    page.drawLine({ start: { x: x + 2.5, y: y + size * 0.5 }, end: { x: x + size * 0.42, y: y + 2.5 }, thickness: 1.4, color: C.white });
    page.drawLine({ start: { x: x + size * 0.42, y: y + 2.5 }, end: { x: x + size - 2, y: y + size - 2.5 }, thickness: 1.4, color: C.white });
  }
}

class Builder {
  constructor(doc, fonts, meta = {}) {
    this.doc = doc;
    this.font = fonts.regular;
    this.bold = fonts.bold;
    this.logo = fonts.logo || null;
    this.meta = meta; // project name, agreement no., date
    this.contentWidth = CONTENT_W;
    this.page = null;
    this.y = 0;
  }

  newPage() {
    this.page = this.doc.addPage(A4);
    this.drawHeader(this.page);
    this.drawFooter(this.page);
    this.y = CONTENT_TOP;
    return this.page;
  }

  // ---- Header ----------------------------------------------------------
  // Identical on every page. Left: brand mark, company name, tagline, then the
  // document title and project. Right: a long brand-coloured band bleeding off
  // the page edge with two overlapping translucent triangles breaking across
  // it - an architectural motif rather than a solid block. Pure vector shapes
  // and flat fills only, so it prints sharp and reads in black & white.
  drawHeader(page) {
    const top = A4[1];
    const rightEdge = A4[0] - MARGIN;
    const meta = this.meta || {};

    // --- right-hand architectural element ---
    const bandTop = top - 26;
    const bandBottom = top - 62;
    const bandLeft = A4[0] - 250;
    page.drawRectangle({
      x: bandLeft,
      y: bandBottom,
      width: A4[0] - bandLeft,
      height: bandTop - bandBottom,
      color: C.primary,
    });

    // Two inverted triangles overlapping the left end of the band and rising
    // above it. Flat fills at low opacity - no gradients.
    const triangle = (cx, halfW, yTop, yTip, opacity) =>
      page.drawSvgPath(`M 0 0 L ${halfW * 2} 0 L ${halfW} ${yTop - yTip} Z`, {
        x: cx - halfW,
        y: yTop,
        color: C.ink,
        opacity,
        borderWidth: 0,
      });
    triangle(bandLeft + 14, 31, top - 8, top - 68, 0.28);
    triangle(bandLeft + 52, 23, top - 14, top - 62, 0.42);

    // --- left brand block ---
    let textX = MARGIN;
    if (this.logo) {
      const aspect = this.logo.width / this.logo.height;
      const w = Math.min(90, 24 * aspect);
      const h = w / aspect;
      page.drawImage(this.logo, { x: MARGIN, y: top - 20 - h, width: w, height: h });
      textX = MARGIN + w + 14;
    } else {
      textX = MARGIN + drawLogoMark(page, MARGIN, top - 44, 24) + 14;
    }

    const nameMaxW = bandLeft - 26 - textX;
    const nameSize = fitSize(this.bold, BRAND.name, nameMaxW, 11.5);
    page.drawText(safe(BRAND.name), { x: textX, y: top - 30, size: nameSize, font: this.bold, color: C.ink });
    if (val(BRAND.tagline)) {
      const tagSize = fitSize(this.bold, BRAND.tagline, nameMaxW, 6.5);
      page.drawText(safe(BRAND.tagline), { x: textX, y: top - 41, size: tagSize, font: this.bold, color: C.primary });
    }

    // --- document title / project (left) and reference block (right) ---
    const refLines = [];
    if (val(meta.agreementNumber)) refLines.push(`AGREEMENT NO. ${val(meta.agreementNumber)}`);
    if (val(meta.date)) refLines.push(`DATE: ${formatDate(meta.date, "")}`);

    const titleMaxW = rightEdge - 200 - MARGIN;
    page.drawText(safe(AGREEMENT_TITLE), {
      x: MARGIN,
      y: top - 82,
      size: fitSize(this.bold, AGREEMENT_TITLE, titleMaxW, 10.5),
      font: this.bold,
      color: C.ink,
    });
    if (val(meta.projectName)) {
      page.drawText(ellipsize(this.font, `PROJECT: ${val(meta.projectName)}`, 8, titleMaxW), {
        x: MARGIN,
        y: top - 95,
        size: 8,
        font: this.font,
        color: C.muted,
      });
    }

    let ry = top - 82;
    refLines.forEach((line, i) => {
      const size = i === 0 ? 8.5 : 8;
      const font = i === 0 ? this.bold : this.font;
      const txt = ellipsize(font, line, size, 200);
      page.drawText(txt, {
        x: rightEdge - font.widthOfTextAtSize(txt, size),
        y: ry,
        size,
        font,
        color: i === 0 ? C.ink : C.muted,
      });
      ry -= 13;
    });

    // --- base rule: full-bleed hairline + short weighted segment ---
    const baseY = top - HEADER_H;
    page.drawLine({ start: { x: 0, y: baseY }, end: { x: A4[0], y: baseY }, thickness: 0.6, color: C.rule });
    page.drawRectangle({ x: 0, y: baseY - 2.4, width: 180, height: 2.4, color: C.primary });
    page.drawRectangle({ x: 180, y: baseY - 2.4, width: 26, height: 2.4, color: C.ink });
  }

  // Footer band + company line. Drawn on agreement pages AND on pages holding
  // uploaded drawings, so nothing looks detached. Page number is stamped last.
  drawFooter(page) {
    const { width } = page.getSize();
    page.drawRectangle({ x: 0, y: 0, width, height: FOOTER_H, color: C.ink });
    page.drawText(safe(`${CONTRACTOR.name}   |   ${BRAND.contact}`), {
      x: MARGIN,
      y: 14,
      size: 8.5,
      font: this.font,
      color: C.footerText,
    });
  }

  ensure(h) {
    if (this.y - h < BOTTOM_LIMIT) this.newPage();
  }

  wrap(text, font, size, maxWidth) {
    const words = safe(text).split(/\s+/).filter(Boolean);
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
    return lines.length ? lines : [""];
  }

  text(str, opts = {}) {
    const { size = 11.5, font = this.font, color = C.body, indent = 0, gap = 8, lineGap = 5 } = opts;
    const lines = this.wrap(str, font, size, this.contentWidth - indent);
    lines.forEach((ln) => {
      this.ensure(size + lineGap);
      this.page.drawText(ln, { x: MARGIN + indent, y: this.y - size, size, font, color });
      this.y -= size + lineGap;
    });
    this.y -= gap;
  }

  // Page-level heading with a soft tinted band. Reserves room for the first
  // lines of content so a title is never stranded at the foot of a page.
  sectionTitle(str) {
    this.ensure(46 + 42);
    this.page.drawRectangle({ x: MARGIN - 8, y: this.y - 26, width: this.contentWidth + 16, height: 26, color: C.tint });
    this.page.drawRectangle({ x: MARGIN - 8, y: this.y - 26, width: 3.5, height: 26, color: C.primary });
    this.page.drawText(safe(str), { x: MARGIN + 2, y: this.y - 18.5, size: 14, font: this.bold, color: C.primary });
    this.y -= 26 + 16;
  }

  // Sub-heading. No divider rule - spacing carries the hierarchy.
  subTitle(str, opts = {}) {
    const { size = 11.5, gapAbove = 4, gapBelow = 10, color = C.ink } = opts;
    this.ensure(size + gapAbove + gapBelow + 4);
    this.y -= gapAbove;
    this.page.drawText(safe(str), { x: MARGIN, y: this.y - size, size, font: this.bold, color });
    this.y -= size + gapBelow;
  }

  bullet(str, opts = {}) {
    const { size = 11, color = C.body, indent = 16 } = opts;
    const lines = this.wrap(str, this.font, size, this.contentWidth - indent - 4);
    lines.forEach((ln, i) => {
      this.ensure(size + 5);
      if (i === 0) {
        this.page.drawCircle({ x: MARGIN + 5, y: this.y - size + 3.2, size: 1.9, color: C.primary });
      }
      this.page.drawText(ln, { x: MARGIN + indent, y: this.y - size, size, font: this.font, color });
      this.y -= size + 5;
    });
    this.y -= 4;
  }

  checkboxBullet(str, opts = {}) {
    const { size = 11, color = C.body } = opts;
    const lines = this.wrap(str, this.font, size, this.contentWidth - 24);
    lines.forEach((ln, i) => {
      this.ensure(size + 6);
      if (i === 0) drawCheckbox(this.page, MARGIN + 1, this.y - size - 1, 10.5, false);
      this.page.drawText(ln, { x: MARGIN + 19, y: this.y - size, size, font: this.font, color });
      this.y -= size + 6;
    });
    this.y -= 4;
  }

  // Two-column "Label | Value" row used by Project Description and the
  // specification sheet. Prints nothing when the value is blank.
  specRow(label, value) {
    const v = val(value);
    if (!v) return;
    const labelLines = this.wrap(label, this.bold, SPEC_SIZE, SPEC_LABEL_W);
    const valueLines = this.wrap(v, this.font, SPEC_SIZE, SPEC_VALUE_W);
    this.drawSpecRow(labelLines, valueLines);
  }

  drawSpecRow(labelLines, valueLines) {
    const rows = Math.max(labelLines.length, valueLines.length);
    const h = rows * SPEC_LINE + SPEC_ROW_PAD;
    this.ensure(h);
    const top = this.y;
    labelLines.forEach((ln, i) =>
      this.page.drawText(ln, { x: SPEC_LABEL_X, y: top - 10 - i * SPEC_LINE, size: SPEC_SIZE, font: this.bold, color: C.ink })
    );
    valueLines.forEach((ln, i) =>
      this.page.drawText(ln, { x: SPEC_VALUE_X, y: top - 10 - i * SPEC_LINE, size: SPEC_SIZE, font: this.font, color: C.body })
    );
    this.y = top - h;
    this.page.drawLine({
      start: { x: MARGIN, y: this.y + 3 },
      end: { x: A4[0] - MARGIN, y: this.y + 3 },
      thickness: 0.5,
      color: C.rowRule,
    });
  }

  gap(h = 8) {
    this.y -= h;
  }
}

// ---- Tables ------------------------------------------------------------
// Wrapping, bordered table. A row is never split across a page break, and the
// header repeats when a long table continues onto the next page.

function drawTable(b, columns, rows, opts = {}) {
  const { size = 10, headerSize = 9.5, padX = 7, padY = 7, lineH = 12.5 } = opts;

  const cellLines = (text, col, font, fontSize) =>
    b.wrap(String(text ?? ""), font, fontSize, col.w - padX * 2);

  const drawHeader = () => {
    const heights = columns.map((c) => cellLines(c.label, c, b.bold, headerSize).length);
    const h = Math.max(...heights) * lineH + padY * 2 - 2;
    b.ensure(h);
    let x = MARGIN;
    const top = b.y;
    columns.forEach((c) => {
      b.page.drawRectangle({ x, y: top - h, width: c.w, height: h, color: C.tint, borderColor: C.rule, borderWidth: 0.6 });
      cellLines(c.label, c, b.bold, headerSize).forEach((ln, i) => {
        const tw = b.bold.widthOfTextAtSize(ln, headerSize);
        let tx = x + padX;
        if (c.align === "right") tx = x + c.w - padX - tw;
        else if (c.align === "center") tx = x + (c.w - tw) / 2;
        b.page.drawText(ln, { x: tx, y: top - padY - headerSize + 1 - i * lineH, size: headerSize, font: b.bold, color: C.ink });
      });
      x += c.w;
    });
    b.y = top - h;
  };

  const drawRow = (row) => {
    const font = row.bold ? b.bold : b.font;
    const lines = columns.map((c, i) => cellLines(row.cells[i], c, font, size));
    const h = Math.max(...lines.map((l) => l.length)) * lineH + padY * 2 - 4;
    if (b.y - h < BOTTOM_LIMIT) {
      b.newPage();
      drawHeader();
    }
    const top = b.y;
    let x = MARGIN;
    columns.forEach((c, i) => {
      b.page.drawRectangle({ x, y: top - h, width: c.w, height: h, color: row.fill, borderColor: C.rule, borderWidth: 0.6 });
      lines[i].forEach((ln, li) => {
        const tw = font.widthOfTextAtSize(ln, size);
        let tx = x + padX;
        if (c.align === "right") tx = x + c.w - padX - tw;
        else if (c.align === "center") tx = x + (c.w - tw) / 2;
        b.page.drawText(ln, { x: tx, y: top - padY - size + 1 - li * lineH, size, font, color: C.body });
      });
      x += c.w;
    });
    b.y = top - h;
  };

  drawHeader();
  rows.forEach(drawRow);
}

// ---- Specification sheet ------------------------------------------------
// Rows a field list will actually print. Blank input => no row.
function fieldRows(d, fields = []) {
  const rows = [];
  fields.forEach((field) => {
    let v = "";
    if (field.derive) v = val(field.derive(d));
    else if (field.inputs) v = field.inputs.map((i) => val(d[i.name])).filter(Boolean).join(field.join || " x ");
    else v = val(d[field.name]);
    if (v) rows.push({ label: field.label, value: v });
  });
  return rows;
}

// Measure a whole section (heading + rows + sub-groups) so it can be kept
// together on one page.
function layoutSpecSection(b, title, rows, groups) {
  const ops = [];
  let height = 0;
  const push = (op) => {
    ops.push(op);
    height += op.h;
  };

  push({ type: "heading", text: String(title).toUpperCase(), h: SPEC_HEAD_H });
  const pushRows = (list) =>
    list.forEach((r) => {
      const labelLines = b.wrap(r.label, b.bold, SPEC_SIZE, SPEC_LABEL_W);
      const valueLines = b.wrap(r.value, b.font, SPEC_SIZE, SPEC_VALUE_W);
      const h = Math.max(labelLines.length, valueLines.length) * SPEC_LINE + SPEC_ROW_PAD;
      push({ type: "row", labelLines, valueLines, h });
    });

  pushRows(rows);
  (groups || []).forEach((g) => {
    push({ type: "group", text: g.title, h: SPEC_GROUP_H });
    pushRows(g.rows);
  });
  push({ type: "space", h: 12 });
  return { ops, height };
}

function drawSpecBlock(b, block) {
  // Keep the whole section on one page; only a section taller than a full
  // page is allowed to flow, and then it breaks between rows.
  const flows = block.height > USABLE_H;
  if (!flows) b.ensure(block.height);

  block.ops.forEach((op) => {
    switch (op.type) {
      case "heading": {
        if (flows) b.ensure(op.h + SPEC_LINE);
        const top = b.y;
        b.page.drawRectangle({ x: MARGIN, y: top - 17, width: 3.5, height: 12, color: C.primary });
        b.page.drawText(safe(op.text), { x: MARGIN + 10, y: top - 16, size: 11.5, font: b.bold, color: C.ink });
        b.y = top - op.h;
        break;
      }
      case "group": {
        if (flows) b.ensure(op.h + SPEC_LINE);
        b.page.drawText(safe(op.text), { x: SPEC_LABEL_X, y: b.y - 18, size: 9.5, font: b.bold, color: C.primary });
        b.y -= op.h;
        break;
      }
      case "row":
        if (flows) b.ensure(op.h);
        b.drawSpecRow(op.labelLines, op.valueLines);
        break;
      default:
        b.y -= op.h;
    }
  });
}

// ---- Registration page --------------------------------------------------
// Top-down cursor: `y` is the TOP of the next element, so labels, boxes and
// section rules can never collide.
function renderRegistrationPage(b, d) {
  const p = b.page;
  const W = b.contentWidth;
  const LABEL_W = 132;
  const ROW_H = 21;
  const ROW_GAP = 10;
  let y = CONTENT_TOP;

  const clip = (value, x, baseY, maxW, size = 9.5) => {
    p.drawText(ellipsize(b.font, value ?? "", size, maxW), { x, y: baseY, size, font: b.font, color: C.body });
  };

  const box = (x, top, w, h) =>
    p.drawRectangle({ x, y: top - h, width: w, height: h, borderColor: C.rule, borderWidth: 0.7, color: rgb(0.995, 0.995, 0.995) });

  // Title
  p.drawText("REGISTRATION FORM", { x: MARGIN, y: y - 18, size: 18, font: b.bold, color: C.ink });
  y -= 26;
  p.drawRectangle({ x: MARGIN, y: y - 2.5, width: 150, height: 2.5, color: C.primary });
  y -= 26;

  // Meta row
  const metaW = (W - 20) / 2;
  const meta = (label, value, x) => {
    p.drawText(label, { x, y: y - 8, size: 7.5, font: b.bold, color: C.primary });
    box(x, y - 13, metaW, ROW_H);
    clip(value, x + 7, y - 27.5, metaW - 14);
  };
  meta("DATE OF REGISTRATION", formatDate(d.registrationDate, ""), MARGIN);
  meta("LOCATION", d.location, MARGIN + metaW + 20);
  y -= 13 + ROW_H + 22;

  // Section head: rule sits well above the first field row.
  const sectionHead = (title) => {
    p.drawText(title, { x: MARGIN, y: y - 10, size: 10.5, font: b.bold, color: C.primary });
    y -= 16;
    p.drawLine({ start: { x: MARGIN, y }, end: { x: MARGIN + W, y }, thickness: 0.7, color: C.rule });
    y -= 16; // clearance between the rule and the first input box
  };

  const row = (label, value) => {
    p.drawText(safe(label), { x: MARGIN, y: y - 14.5, size: 9, font: b.bold, color: C.ink });
    const bx = MARGIN + LABEL_W;
    const bw = W - LABEL_W;
    box(bx, y, bw, ROW_H);
    clip(value, bx + 7, y - 14.5, bw - 14);
    y -= ROW_H + ROW_GAP;
  };

  const row2 = (l1, v1, l2, v2) => {
    const halfW = (W - 20) / 2;
    const lw = 72;
    p.drawText(safe(l1), { x: MARGIN, y: y - 14.5, size: 9, font: b.bold, color: C.ink });
    box(MARGIN + lw, y, halfW - lw, ROW_H);
    clip(v1, MARGIN + lw + 7, y - 14.5, halfW - lw - 14);
    if (l2 != null) {
      const rx = MARGIN + halfW + 20;
      p.drawText(safe(l2), { x: rx, y: y - 14.5, size: 9, font: b.bold, color: C.ink });
      box(rx + lw, y, halfW - lw, ROW_H);
      clip(v2, rx + lw + 7, y - 14.5, halfW - lw - 14);
    }
    y -= ROW_H + ROW_GAP;
  };

  sectionHead("PERSONAL INFORMATION");
  row("First Name", d.firstName);
  row("Last Name", d.lastName);
  row("Date of Birth", formatDate(d.dob, ""));
  row("Email", d.email);
  p.drawText("Gender", { x: MARGIN, y: y - 14.5, size: 9, font: b.bold, color: C.ink });
  let gx = MARGIN + LABEL_W;
  ["Male", "Female"].forEach((g) => {
    drawCheckbox(p, gx, y - 16, 11, d.gender === g);
    p.drawText(g, { x: gx + 17, y: y - 14.5, size: 9.5, font: b.font, color: C.body });
    gx += 90;
  });
  y -= ROW_H + ROW_GAP;
  row("Phone Number", d.phone);
  row("Identity Type", d.identityType);
  row("Id No", d.identityNumber);
  row("Occupation", d.occupation);

  y -= 8;
  sectionHead("ADDRESS DETAIL");
  row("Present Address", d.address);
  row2("City", d.city, "State", d.state);
  row2("Zip Code", d.zipCode, null, null);

  y -= 8;
  sectionHead("WORKING DETAIL");
  const map = d.workTypes || {};
  let wx = MARGIN;
  let wy = y;
  WORK_TYPES.forEach((t) => {
    const tw = 17 + b.font.widthOfTextAtSize(t, 9.5) + 22;
    if (wx + tw > MARGIN + W) {
      wx = MARGIN;
      wy -= 22;
    }
    drawCheckbox(p, wx, wy - 15, 11, !!map[t]);
    p.drawText(t, { x: wx + 17, y: wy - 13.5, size: 9.5, font: b.font, color: C.body });
    wx += tw;
  });
}

// ---- Agreement body -----------------------------------------------------

function checkedClauses(items, checks, texts, bucket) {
  const m = checks || {};
  const t = texts || {};
  return items
    .filter((item) => (m[item.key] === undefined ? true : m[item.key]))
    .map((item) => {
      const override = t[`${bucket}.${item.key}`];
      return val(override === undefined ? item.label : override);
    })
    .filter(Boolean);
}

function customClauses(list) {
  return (list || []).map(val).filter(Boolean);
}

function renderAgreement(b, d) {
  const ownerName = `${d.firstName || ""} ${d.lastName || ""}`.trim() || "____________";
  const ownerAddr = [d.address, d.city, d.state, d.zipCode].filter(Boolean).join(", ") || "____________";

  // PAGE 1 — Registration
  b.newPage();
  renderRegistrationPage(b, d);

  // PAGE 2 — Terms of Agreement
  b.newPage();
  b.sectionTitle("TERMS OF AGREEMENT");
  b.text(`This Construction Agreement is made and entered into on ${formatDate(d.registrationDate)} by and between:`, { font: b.bold });
  b.text(`OWNER: ${ownerName}`, { color: C.danger, font: b.bold, gap: 2 });
  b.text(`${val(d.identityType) || "ID"} No. - ${val(d.identityNumber) || "____________"}`, { color: C.danger, gap: 2 });
  b.text(ownerAddr);
  b.text("AND", { font: b.bold });
  b.text(`CONTRACTOR: ${CONTRACTOR.name}`, { color: C.danger, font: b.bold, gap: 2 });
  b.text(CONTRACTOR.addressLines.join(" "));
  b.gap(10);
  b.subTitle("PROJECT DESCRIPTION");
  b.text("The Contractor agrees to perform the construction work described as follows:", { gap: 10 });
  b.specRow("Project Name", d.projectName);
  b.specRow("Total Plot Area", val(d.plotArea) ? `${val(d.plotArea)} sq. ft.` : "");
  b.specRow("Covered Area", val(d.coveredArea) ? `${val(d.coveredArea)} sq. ft. (approx)` : "");
  b.specRow("Facing of the Plot", d.plotFacing);
  b.specRow("Type of Construction", d.constructionType);
  b.specRow("Project Address", d.projectAddress);

  // PAGE 3 — Scope of Work (two-column table + clauses)
  const scopeRows = scopeTableRows(d);
  const scopeClauses = customClauses(d.scopeLines);
  if (scopeRows.length || scopeClauses.length) {
    b.newPage();
    b.sectionTitle("SCOPE OF WORK");
    if (scopeRows.length) {
      b.text("This covers the basic building structure involving use of:", { gap: 12 });
      drawTable(
        b,
        [
          { label: "Scope of Work", w: 185 },
          { label: "Description", w: CONTENT_W - 185 },
        ],
        scopeRows.map((r) => ({ cells: [r.scope, r.description] }))
      );
      b.gap(20);
    }
    scopeClauses.forEach((line) => b.bullet(line));
  }

  // PAGE 4 — Specification of Work
  const generalClauses = customClauses(d.generalSpecClauses);
  const blocks = [];
  SPEC_SECTIONS.forEach((section) => {
    if ((d.specificationChecks?.[section.key] ?? true) === false) return;
    const rows = fieldRows(d, section.fields);
    const groups = (section.groups || [])
      .map((g) => ({ title: g.title, rows: fieldRows(d, g.fields) }))
      .filter((g) => g.rows.length);
    if (!rows.length && !groups.length) return;
    blocks.push(layoutSpecSection(b, section.title, rows, groups));
  });
  (d.customSpecifications || [])
    .filter((item) => d.customSpecificationChecks?.[item.id] ?? true)
    .forEach((item) => {
      const title = val(item.title);
      const note = val(d[`customSpecNote_${item.id}`]);
      if (title && note) blocks.push(layoutSpecSection(b, title, [{ label: "Details", value: note }], []));
    });

  if (generalClauses.length || blocks.length) {
    b.newPage();
    b.sectionTitle("SPECIFICATION OF WORK");
    if (generalClauses.length) {
      generalClauses.forEach((para) => b.text(para, { gap: 4 }));
      b.gap(8);
    }
    blocks.forEach((block) => drawSpecBlock(b, block));
  }

  // PAGE 5 — Exclusions / Inclusions
  const exclusions = [
    ...checkedClauses(EXCLUSIONS, d.exclusions, d.clauseText, "exclusions"),
    ...customClauses(d.exclusionsCustom),
  ];
  const inclusions = [
    ...checkedClauses(INCLUSIONS, d.inclusions, d.clauseText, "inclusions"),
    ...customClauses(d.inclusionsCustom),
  ];
  if (exclusions.length || inclusions.length) {
    b.newPage();
    if (exclusions.length) {
      b.sectionTitle("EXCLUSIONS");
      exclusions.forEach((t) => b.bullet(t));
      b.gap(14);
    }
    if (inclusions.length) {
      b.sectionTitle("INCLUSIONS");
      inclusions.forEach((t) => b.bullet(t));
    }
  }

  // PAGE 6 — Client Consent
  const clientConsent = [
    ...checkedClauses(CLIENT_CONSENT, d.clientConsentChecks, d.clauseText, "clientConsent"),
    ...customClauses(d.clientConsentCustom),
  ];
  if (clientConsent.length) {
    b.newPage();
    b.sectionTitle("CLIENT'S CONSENT");
    clientConsent.forEach((t) => b.checkboxBullet(t));
  }

  // PAGE 7 — Contractor Consent
  const contractorConsent = [
    ...checkedClauses(CONTRACTOR_CONSENT, d.contractorConsentChecks, d.clauseText, "contractorConsent"),
    ...customClauses(d.contractorConsentCustom),
  ];
  if (contractorConsent.length) {
    b.newPage();
    b.sectionTitle("CONTRACTOR'S CONSENT");
    b.text(CONTRACTOR_CONSENT_INTRO, { gap: 12 });
    contractorConsent.forEach((t) => b.checkboxBullet(t));
  }

  // PAGE 8 — Terms of Payment
  const paymentRows = (d.paymentRows || []).filter(
    (r) => val(r.scope) || val(r.area) || val(r.rate) || val(r.amount)
  );
  b.newPage();
  b.sectionTitle("TERMS OF PAYMENT");
  if (paymentRows.length) {
    renderPaymentTable(b, paymentRows);
    b.gap(26);
  }
  b.subTitle("PAYMENT NOTES");
  PAYMENT_NOTES.forEach((n, i) => b.text(`${i + 1}.  ${n}`, { gap: 5 }));
  b.gap(6);
  b.text(PAYMENT_NOTE_FOOTER, { size: 9.5, color: C.muted });

  // PAGE 9 — Payment Milestones
  const milestones = (d.milestones || []).filter((m) => val(m.percentage) || val(m.description));
  if (milestones.length) {
    b.newPage();
    b.sectionTitle("PAYMENT MILESTONES");
    const grandTotal = computeGrandTotal(paymentRows);
    drawTable(
      b,
      [
        { label: "%", w: 55, align: "center" },
        { label: "Description", w: CONTENT_W - 55 - 120 },
        { label: "Amount", w: 120, align: "right" },
      ],
      milestones.map((m) => ({
        cells: [
          val(m.percentage) ? `${val(m.percentage)}%` : "",
          val(m.description),
          val(m.percentage) ? inr((grandTotal * (Number(m.percentage) || 0)) / 100) : "",
        ],
      }))
    );
    b.gap(22);
    b.text(
      "This payment structure ensures that funds are released as specific milestones are met, providing a clear and transparent basis for progress payments throughout the duration of the project.",
      { font: b.bold }
    );
  }

  // FINAL PAGE — the one and only signature block
  renderSignaturePage(b);
}

// The one and only signature page. Same block as before, now on its own page
// directly under the heading instead of repeating on every page.
function renderSignaturePage(b) {
  b.newPage();
  b.sectionTitle("SIGNATURES");

  const sigY = b.y - 24;
  const p = b.page;

  p.drawText("Signature", { x: MARGIN, y: sigY, size: 11, font: b.bold, color: C.danger });
  p.drawLine({
    start: { x: MARGIN + 62, y: sigY + 5 },
    end: { x: A4[0] - MARGIN, y: sigY + 5 },
    thickness: 0.8,
    color: C.rule,
  });
  p.drawText(SIGNATURE_ACKNOWLEDGEMENT, {
    x: MARGIN,
    y: sigY - 20,
    size: 9,
    font: b.font,
    color: C.body,
    maxWidth: CONTENT_W,
    lineHeight: 12,
  });
  p.drawText("Client's Signature:", { x: MARGIN, y: sigY - 55, size: 10, font: b.bold, color: C.ink });
  p.drawText("Advisor's Signature:", { x: A4[0] / 2 + 10, y: sigY - 55, size: 10, font: b.bold, color: C.ink });
  p.drawText("Date:", { x: MARGIN, y: sigY - 78, size: 9, font: b.font, color: C.body });
  p.drawText("Date:", { x: A4[0] / 2 + 10, y: sigY - 78, size: 9, font: b.font, color: C.body });
  b.y = sigY - 90;
}

function renderPaymentTable(b, rows) {
  const scopeW = CONTENT_W - 40 - 70 - 70 - 100;
  let total = 0;
  const dataRows = rows.map((row, i) => {
    const amt = computeAmount(row);
    total += amt;
    return {
      cells: [i + 1, val(row.scope), val(row.area), val(row.rate), amt ? amt.toLocaleString("en-IN") : ""],
    };
  });
  dataRows.push({ cells: ["", "", "", "TOTAL", total.toLocaleString("en-IN")], bold: true, fill: C.tint });
  drawTable(
    b,
    [
      { label: "S.No", w: 40, align: "center" },
      { label: "Scope of Work", w: scopeW },
      { label: "Area", w: 70, align: "right" },
      { label: "Rate", w: 70, align: "right" },
      { label: "Amount", w: 100, align: "right" },
    ],
    dataRows
  );
}

// ---- Uploaded drawings --------------------------------------------------
// Each uploaded page/image gets a full agreement page: same header, same
// footer, same margins, a caption, and the artwork fitted inside a thin frame.

async function embedAttachment(doc, att) {
  const bytes = await att.file.arrayBuffer();
  const type = String(att.file.type || "").toLowerCase();
  const name = String(att.file.name || "").toLowerCase();

  if (type.startsWith("image/") || /\.(png|jpe?g|jpg)$/.test(name)) {
    const isPng = type.includes("png") || name.endsWith(".png");
    const img = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
    return [{ kind: "image", art: img, width: img.width, height: img.height, rotation: 0 }];
  }

  const src = await PDFDocument.load(bytes);
  const embedded = await doc.embedPages(src.getPages());
  return embedded.map((art, i) => ({
    kind: "page",
    art,
    width: art.width,
    height: art.height,
    rotation: src.getPage(i).getRotation().angle || 0,
  }));
}

function drawAttachmentPage(b, item, caption) {
  b.newPage();
  if (caption) b.sectionTitle(caption);

  const boxTop = b.y - 4;
  const boxBottom = BOTTOM_LIMIT + 6;
  const boxW = CONTENT_W;
  const boxH = boxTop - boxBottom;

  const rot = ((item.rotation % 360) + 360) % 360;
  const swapped = rot === 90 || rot === 270;
  const natW = swapped ? item.height : item.width;
  const natH = swapped ? item.width : item.height;
  const scale = Math.min(boxW / natW, boxH / natH);
  const drawW = natW * scale;
  const drawH = natH * scale;
  const sw = item.width * scale;
  const sh = item.height * scale;
  const x0 = MARGIN + (boxW - drawW) / 2;
  const y0 = boxBottom + (boxH - drawH) / 2;

  // Thin frame around the artwork.
  b.page.drawRectangle({
    x: x0 - 4,
    y: y0 - 4,
    width: drawW + 8,
    height: drawH + 8,
    borderColor: C.rule,
    borderWidth: 0.6,
  });

  const placement = { 0: { x: x0, y: y0, r: 0 }, 90: { x: x0, y: y0 + drawH, r: -90 }, 180: { x: x0 + sw, y: y0 + sh, r: 180 }, 270: { x: x0 + drawW, y: y0, r: 90 } }[rot];
  const options = { x: placement.x, y: placement.y, width: sw, height: sh, rotate: degrees(placement.r) };

  if (item.kind === "image") b.page.drawImage(item.art, options);
  else b.page.drawPage(item.art, options);

  b.y = boxBottom;
}

// Stamp "Page X of Y" on every page of the finished document, so uploaded
// drawings are numbered in the same continuous sequence.
function stampPageNumbers(doc, font) {
  const pages = doc.getPages();
  const total = pages.length;
  pages.forEach((page, i) => {
    const { width } = page.getSize();
    const label = `Page ${i + 1} of ${total}`;
    const w = font.widthOfTextAtSize(label, 8);
    page.drawText(label, { x: width - MARGIN - w, y: 14, size: 8, font, color: C.white });
  });
}

// Load the brand logo from /public and embed it (PNG). Falls back through the
// configured candidates, then to the vector mark, so generation never fails.
async function loadLogoImage(doc) {
  const base = process.env.PUBLIC_URL || "";
  for (const file of BRAND.logoFiles || []) {
    try {
      const res = await fetch(base + file);
      if (!res.ok) continue;
      return await doc.embedPng(await res.arrayBuffer());
    } catch (e) {
      // try the next candidate
    }
  }
  return null;
}

async function makeFonts(doc) {
  return {
    regular: await doc.embedFont(StandardFonts.Helvetica),
    bold: await doc.embedFont(StandardFonts.HelveticaBold),
    logo: await loadLogoImage(doc),
  };
}

// ---- Public API --------------------------------------------------------

export async function generateAgreementPdf(formData) {
  const headerMeta = {
    projectName: formData.projectName,
    agreementNumber: formData.agreementNumber,
    date: formData.registrationDate,
  };

  // 1) Build the agreement document.
  const agreementDoc = await PDFDocument.create();
  const agreementFonts = await makeFonts(agreementDoc);
  renderAgreement(new Builder(agreementDoc, agreementFonts, headerMeta), formData);
  const agreementCount = agreementDoc.getPageCount();

  // 2) Collect attachments (array + legacy single floorPlanFile).
  const atts = [...(formData.attachments || [])].filter((a) => a && a.file);
  if (formData.floorPlanFile) {
    atts.push({ file: formData.floorPlanFile, insertAfterPage: "end" });
  }

  if (atts.length === 0) {
    stampPageNumbers(agreementDoc, agreementFonts.bold);
    return agreementDoc.save();
  }

  // 3) Assemble the final document, giving every uploaded drawing a proper
  //    agreement page at the requested position.
  const finalDoc = await PDFDocument.create();
  const finalFonts = await makeFonts(finalDoc);
  const fb = new Builder(finalDoc, finalFonts, headerMeta);
  const agreementPages = await finalDoc.copyPages(agreementDoc, agreementDoc.getPageIndices());

  for (const att of atts) {
    try {
      att._items = await embedAttachment(finalDoc, att);
    } catch (e) {
      console.error("Failed to merge attachment:", e);
      throw new Error(
        `Could not merge "${att.file.name || "an attached file"}". Make sure it is a valid PDF, PNG or JPG file.`
      );
    }
  }

  const isEnd = (a) =>
    a.insertAfterPage === "end" ||
    (typeof a.insertAfterPage === "number" && a.insertAfterPage > agreementCount);

  const place = (att) => {
    const label = [val(att.kind), val(att.title)].filter(Boolean).join(" - ");
    att._items.forEach((item, i) => {
      const suffix = att._items.length > 1 ? ` (${i + 1} of ${att._items.length})` : "";
      drawAttachmentPage(fb, item, (label || "ATTACHMENT").toUpperCase() + suffix);
    });
  };

  agreementPages.forEach((page, i) => {
    finalDoc.addPage(page);
    atts.filter((a) => !isEnd(a) && a.insertAfterPage === i + 1).forEach(place);
  });
  atts.filter(isEnd).forEach(place);

  stampPageNumbers(finalDoc, finalFonts.bold);
  return finalDoc.save();
}

export function downloadPdf(bytes, filename = "Construction-Agreement.pdf") {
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
