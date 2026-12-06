// Teacher: an exam's results as CSV, Excel (.xlsx) or JSON (for the PDF report).
//   ?format=csv|xlsx|json   &class=T1-S1 (optional)
import { db, err, noDb } from "@/lib/api";
import { getTeacher } from "@/lib/auth";
import { csvCell } from "@/lib/exams";
import { loadResults } from "@/lib/exam-results";
import { buildResultsXlsx } from "@/lib/exam-xlsx";
import { downloadHeader, exportName } from "@/lib/filename";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const teacher = await getTeacher();
  if (!teacher) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const { id } = await params;
  const u = new URL(req.url).searchParams;
  const format = u.get("format") ?? "csv";
  const mask = u.get("hide") === "1";
  const res = await loadResults(id, teacher.id, u.get("class"));
  if (!res) return err("Exam not found.", 404);

  if (format === "json") return Response.json({ ...res, teacher: teacher.displayName || teacher.username });

  // IDIC-{quiz_name}-{class}; a results sheet covers many students, so there's no student part.
  const name = exportName(res.exam.title, res.classFilter ?? "All_classes");

  if (format === "xlsx") {
    const buf = await buildResultsXlsx(res, teacher.displayName || teacher.username, mask);
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": downloadHeader(name, "xlsx"),
      },
    });
  }

  const head = ["student_id", "first_name", "last_name", "class", "score", "max_score", "percent", "attempts", "submitted_at", "auto_submitted"];
  const lines = [head.join(",")].concat(
    res.rows.map((r) =>
      [
        r.student_id, r.first_name, r.last_name, r.class_section, mask && r.score !== null ? "**" : r.score ?? "", r.max_score ?? "",
        mask && r.percent !== null ? "**" : r.percent === null ? "" : Math.round(r.percent), r.attempts, r.submitted_at ?? "", r.submitted_at ? (r.auto_submitted ? "yes" : "no") : "",
      ].map(csvCell).join(","),
    ),
  );
  return new Response(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": downloadHeader(name, "csv"),
    },
  });
}
