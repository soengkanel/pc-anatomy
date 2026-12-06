// Course catalogue shared by the teacher portal. `prefix` is how lesson keys
// are namespaced in LESSONS (the IT intro course has no prefix).
export type CourseMeta = {
  slug: "it-intro";
  title: string;
  subtitle: string;
  href: string;
  prefix: string | null;
};

export const COURSES: CourseMeta[] = [
  { slug: "it-intro", title: "Introduction to IT", subtitle: "For students starting from zero", href: "/lecture", prefix: null },
];

export const courseOfKey = (key: string): CourseMeta["slug"] =>
  COURSES.find((c) => c.prefix && key.startsWith(c.prefix))?.slug ?? "it-intro";

/** Canonical course URL: /{teacher}/courses/{course_id} (course_id = slug). */
export const courseUrl = (teacher: string, slug: string) => `/${teacher}/courses/${slug}`;

export const isCourseSlug = (s: string): s is CourseMeta["slug"] => COURSES.some((c) => c.slug === s);
