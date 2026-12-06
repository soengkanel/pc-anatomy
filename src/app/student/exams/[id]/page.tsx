// Route: /student/exams/{id} — take a quiz or exam.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StudentExamRunner } from "@/components/portal/exams/StudentExamRunner";
import { studentContext } from "@/lib/auth";

export const metadata: Metadata = { title: "Quiz — IDIC", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await studentContext())) redirect(`/?next=${encodeURIComponent(`/student/exams/${id}`)}`);
  return <StudentExamRunner id={id} />;
}
