// Route: /card/<token> — a student's shared digital ID card (public, but only with the secret link).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/api";
import { DigitalCard } from "@/components/lms/DigitalCard";

export const dynamic = "force-dynamic";
// A private link: keep it out of search engines and don't leak it in referrers.
export const metadata: Metadata = {
  title: "Student ID card — IDIC",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function CardPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{20,40}$/.test(token) || !db) notFound();
  const r = await db.query<{ student_id: string; first_name: string; last_name: string; class_section: string; has_photo: boolean }>(
    "select student_id, first_name, last_name, class_section, (photo is not null) as has_photo from students where card_token = $1 and dropped_at is null",
    [token],
  );
  const s = r.rows[0];
  if (!s) notFound();
  return (
    <main className="grid min-h-screen place-items-center bg-[#07090f] px-4 py-10">
      <div className="w-full">
        <DigitalCard
          firstName={s.first_name}
          lastName={s.last_name}
          classSection={s.class_section}
          phone={s.student_id}
          photoSrc={s.has_photo ? `/api/card/${token}/photo` : null}
        />
        <p className="mt-6 text-center text-[12.5px] text-neutral-500">
          Shared by the student. <Link href="/home" className="text-violet-300 underline-offset-2 hover:underline">About IDIC</Link>
        </p>
      </div>
    </main>
  );
}
