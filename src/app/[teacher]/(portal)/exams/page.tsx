import { TeacherExamsTab } from "@/components/portal/exams/TeacherExamsTab";
import { guardTeacher } from "@/lib/teacher-guard";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ teacher: string }> }) {
  const t = await guardTeacher((await params).teacher);
  return <TeacherExamsTab base={`/${t.username}`} />;
}
