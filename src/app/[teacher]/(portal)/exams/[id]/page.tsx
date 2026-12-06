import { TeacherExamEditor } from "@/components/portal/exams/TeacherExamEditor";
import { guardTeacher } from "@/lib/teacher-guard";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ teacher: string; id: string }> }) {
  const p = await params;
  const t = await guardTeacher(p.teacher);
  return <TeacherExamEditor id={p.id} base={`/${t.username}`} />;
}
