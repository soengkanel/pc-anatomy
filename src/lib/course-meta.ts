// Page metadata for each course, keyed by course slug (the {course_id} in
// /{teacher}/courses/{course_id}).
import type { Metadata } from "next";
import { SITE_NAME, absoluteUrl } from "@/lib/site";
import type { CourseMeta } from "@/lib/courses";

const META: Record<CourseMeta["slug"], { title: string; description: string; ogDescription: string }> = {
  "it-intro": {
    title: "Introduction to Information Technology — IDIC Lecture",
    description:
      "A structured lecture covering Hardware, Software, Networking, Websites, Programming, Databases, the Internet, Cyber Security, and Artificial Intelligence.",
    ogDescription: "Classroom teaching material covering the nine core topics of Information Technology.",
  },
};

export function courseMetadata(slug: CourseMeta["slug"], path: string): Metadata {
  const m = META[slug];
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: absoluteUrl(path) },
    openGraph: { title: m.title, description: m.ogDescription, url: absoluteUrl(path), siteName: SITE_NAME, type: "article" },
  };
}
