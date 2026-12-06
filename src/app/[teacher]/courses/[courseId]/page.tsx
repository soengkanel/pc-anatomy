// Route: /{teacher}/courses/{course_id} — the course itself (lessons, quizzes, exercises).
// course_id is the course slug: it-intro.
// The page only exists under the teacher who owns the course, and only once they
// have shared it (the owner can always preview). Viewing requires a signed-in student or teacher; once shared, any signed-in student can read it.
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { courseMetadata } from "@/lib/course-meta";
import { visibleOwner } from "@/lib/course-owner";
import { getTeacher, studentContext } from "@/lib/auth";
import { isCourseSlug } from "@/lib/courses";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ teacher: string; courseId: string }> };

async function resolve({ params }: P) {
  const { teacher, courseId } = await params;
  if (!isCourseSlug(courseId)) notFound();
  // Signed out → sign-in first (student, "view as", or teacher). Nothing is readable anonymously.
  if (!(await studentContext()) && !(await getTeacher())) {
    redirect(`/?next=${encodeURIComponent(`/${teacher}/courses/${courseId}`)}`);
  }
  // Not shared (and viewer isn't the owner) looks exactly like a course that doesn't exist.
  const owner = await visibleOwner(courseId);
  if (!owner) notFound();
  // Right course, wrong teacher in the URL → the canonical one.
  if (owner.toLowerCase() !== teacher.toLowerCase()) redirect(`/${owner}/courses/${courseId}`);
  return { owner, slug: courseId };
}

export async function generateMetadata(p: P): Promise<Metadata> {
  const { owner, slug } = await resolve(p);
  return courseMetadata(slug, `/${owner}/courses/${slug}`);
}

export default async function CoursePage(p: P) {
  const { slug } = await resolve(p);
  switch (slug) {
    case "it-intro": {
      const { LecturePage } = await import("@/components/lecture/LecturePage");
      return <LecturePage />;
    }
  }
}
