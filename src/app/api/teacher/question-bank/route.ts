// Teacher: the chapter question bank (with answers), to copy questions into an exam.
import { NextResponse } from "next/server";
import { err } from "@/lib/api";
import { getTeacher } from "@/lib/auth";
import { QUESTION_BANK } from "@/lib/question-bank";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getTeacher())) return err("Teacher sign-in required.", 401);
  return NextResponse.json({ chapters: QUESTION_BANK });
}
