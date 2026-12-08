import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";

import { canManageNohehs } from "@/lib/admin-permissions";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { noheTrackSchema } from "@/lib/validations";

async function ensureNoheAdmin() {
  const session = await getServerSession(authOptions);
  return canManageNohehs(session?.user.role);
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await ensureNoheAdmin())) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const payload = await request.json();
  const parsed = noheTrackSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "اطلاعات نوحه نامعتبر است" },
      { status: 400 },
    );
  }

  const { id } = await context.params;
  const category = await db.noheCategory.findUnique({ where: { id }, select: { id: true } });
  if (!category) {
    return NextResponse.json({ message: "دسته پیدا نشد" }, { status: 404 });
  }

  const last = await db.noheTrack.aggregate({
    where: { categoryId: id },
    _max: { sortOrder: true },
  });
  const track = await db.noheTrack.create({
    data: {
      categoryId: id,
      title: parsed.data.title,
      audioUrl: parsed.data.audioUrl,
      sortOrder: (last._max.sortOrder ?? -1) + 1,
    },
  });
  revalidatePath("/nohehs");
  return NextResponse.json({ track }, { status: 201 });
}
