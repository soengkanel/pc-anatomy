// SERVER-ONLY: a formatted Excel workbook of an exam's results — letterhead, summary, banded
// table, and a print setup with page header/footer and repeating column titles.
import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import ExcelJS from "exceljs";
import type { Results } from "@/lib/exam-results";

const NAVY = "FF0C2454"; // IDIC logo navy
const SUBJECT = "Introduction to Information Technology";

/** `mask`: show ** instead of scores, percents and score statistics. */
export async function buildResultsXlsx(r: Results, by: string, mask = false): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "IDIC";
  wb.created = new Date();
  const ws = wb.addWorksheet("Results", {
    views: [{ state: "frozen", ySplit: 10, showGridLines: false }],
    pageSetup: {
      paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0,
      horizontalCentered: true, margins: { left: 0.5, right: 0.5, top: 0.9, bottom: 0.8, header: 0.35, footer: 0.35 },
      printTitlesRow: "10:10",
    },
    headerFooter: {
      oddHeader: "&L&\"Arial,Bold\"&10IDIC — Student results&R&\"Arial,Regular\"&9&D",
      oddFooter: "&L&\"Arial,Regular\"&8Confidential — for teaching staff only&C&\"Arial,Regular\"&9Page &P of &N&R&\"Arial,Regular\"&8&F",
    },
  });
  const cols = [
    { h: "No.", w: 6 }, { h: "Mobile number", w: 16 }, { h: "First name", w: 18 }, { h: "Last name", w: 18 },
    { h: "Class", w: 10 }, { h: "Attempts", w: 10 }, { h: "Score", w: 9 }, { h: "Out of", w: 9 }, { h: "Percent", w: 10 },
    { h: "Status", w: 16 }, { h: "Handed in", w: 20 },
  ];
  ws.columns = cols.map((c) => ({ width: c.w }));
  const last = cols.length;
  const lastCol = ws.getColumn(last).letter;

  // Letterhead: logo (if available) + titles.
  try {
    const img = await readFile(path.join(process.cwd(), "public", "idic-logo.jpg"));
    const id = wb.addImage({ buffer: img as unknown as ExcelJS.Buffer, extension: "jpeg" });
    ws.addImage(id, { tl: { col: 0.15, row: 0.2 }, ext: { width: 78, height: 78 } });
  } catch {
    /* logo is optional */
  }
  ws.mergeCells(`C1:${lastCol}1`);
  ws.getCell("C1").value = (r.exam.kind === "exam" ? "EXAMINATION RESULTS" : "QUIZ RESULTS");
  ws.getCell("C1").font = { name: "Arial", size: 11, bold: true, color: { argb: NAVY } };
  ws.mergeCells(`C2:${lastCol}2`);
  ws.getCell("C2").value = r.exam.title;
  ws.getCell("C2").font = { name: "Arial", size: 18, bold: true };
  ws.mergeCells(`C3:${lastCol}3`);
  ws.getCell("C3").value = SUBJECT;
  ws.getCell("C3").font = { name: "Arial", size: 11, color: { argb: "FF555555" } };
  ws.mergeCells(`C4:${lastCol}4`);
  ws.getCell("C4").value = `Class: ${r.classFilter ?? "All classes"}   ·   Generated: ${new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}   ·   By: ${by}`;
  ws.getCell("C4").font = { name: "Arial", size: 9.5, color: { argb: "FF555555" } };
  ws.getRow(1).height = 20; ws.getRow(2).height = 28; ws.getRow(3).height = 18; ws.getRow(4).height = 18;
  for (let c = 1; c <= last; c++) {
    ws.getCell(5, c).border = { top: { style: "medium", color: { argb: NAVY } } };
  }

  // Summary block.
  const s = r.stats;
  const summary: [string, string | number][] = [
    ["Assigned", s.assigned], ["Handed in", s.submitted], ["Not taken", s.notTaken],
    ["Average", mask ? "**" : s.average ?? "—"], ["Highest", mask ? "**" : s.highest ?? "—"], ["Lowest", mask ? "**" : s.lowest ?? "—"],
  ];
  // Two compact label/value rows (6–7) spread across the table width.
  const spots = [1, 3, 5, 7, 9, 11].map((c) => Math.min(c, last));
  summary.forEach(([k, v], i) => {
    const lab = ws.getCell(6, spots[i]);
    lab.value = k;
    lab.font = { name: "Arial", size: 8.5, color: { argb: "FF666666" } };
    const val = ws.getCell(7, spots[i]);
    val.value = v;
    val.font = { name: "Arial", size: 13, bold: true, color: { argb: NAVY } };
    val.alignment = { horizontal: "left" };
  });
  ws.getCell("A8").value = `Maximum score: ${r.exam.maxScore}   ·   ${r.exam.questionCount} questions${r.exam.timeLimit ? `   ·   ${r.exam.timeLimit} minutes` : ""}`;
  ws.getCell("A8").font = { name: "Arial", size: 9, italic: true, color: { argb: "FF666666" } };

  // Table.
  const head = ws.getRow(10);
  cols.forEach((c, i) => {
    const cell = head.getCell(i + 1);
    cell.value = c.h;
    cell.font = { name: "Arial", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
    cell.alignment = { vertical: "middle", horizontal: i >= 5 && i <= 8 ? "center" : "left" };
  });
  head.height = 22;
  r.rows.forEach((x, i) => {
    const status = x.submitted_at ? (x.auto_submitted ? "Handed in (auto)" : "Handed in") : x.attempts ? "In progress" : "Not taken";
    const row = ws.getRow(11 + i);
    const vals: (string | number | Date | null)[] = [
      i + 1, x.student_id, x.first_name, x.last_name, x.class_section, x.attempts,
      mask && x.score !== null ? "**" : x.score, x.max_score, mask && x.percent !== null ? "**" : x.percent === null ? null : x.percent / 100, status, x.submitted_at ? new Date(x.submitted_at) : null,
    ];
    vals.forEach((v, c) => {
      const cell = row.getCell(c + 1);
      cell.value = v;
      cell.font = { name: "Arial", size: 10 };
      cell.border = { bottom: { style: "hair", color: { argb: "FFBBBBBB" } } };
      cell.alignment = { vertical: "middle", horizontal: c >= 5 && c <= 8 ? "center" : "left" };
      if (i % 2) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF4F2FB" } };
    });
    row.getCell(2).numFmt = "@";
    row.getCell(9).numFmt = "0%";
    row.getCell(11).numFmt = "dd mmm yyyy hh:mm";
    if (!x.submitted_at) row.getCell(10).font = { name: "Arial", size: 10, color: { argb: "FFB45309" } };
  });
  const endRow = 10 + Math.max(r.rows.length, 1);
  ws.autoFilter = { from: { row: 10, column: 1 }, to: { row: endRow, column: last } };
  for (let c = 1; c <= last; c++) ws.getCell(endRow, c).border = { bottom: { style: "medium", color: { argb: NAVY } } };
  ws.getCell(endRow + 2, 1).value = "Generated by IDIC — confidential, for teaching staff only.";
  ws.getCell(endRow + 2, 1).font = { name: "Arial", size: 8.5, italic: true, color: { argb: "FF888888" } };
  ws.pageSetup.printArea = `A1:${lastCol}${endRow + 2}`;

  return Buffer.from(await wb.xlsx.writeBuffer());
}
