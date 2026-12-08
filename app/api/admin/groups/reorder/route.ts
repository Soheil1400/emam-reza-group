import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

const reorderSchema = z.object({
  ids: z.array(z.string().min(1)).min(1, "ترتیب حلقه‌ها نامعتبر است"),
});

async function ensureAdmin() {
  const session = await getServerSession(authOptions);
  return (
    session?.user.role === "ADMIN" ||
    session?.user.role === "SUB_ADMIN" ||
    session?.user.role === "COMMANDER" ||
    session?.user.role === "CIRCLE_LEAD"
  );
}

export async function PUT(request: Request) {
  if (!(await ensureAdmin())) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const payload = await request.json();
  const parsed = reorderSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "ترتیب نامعتبر است" }, { status: 400 });
  }

  const ids = parsed.data.ids;
  const existing = await db.group.findMany({ select: { id: true } });
  const existingIds = new Set(existing.map((group) => group.id));
  if (ids.length !== existing.length || ids.some((id) => !existingIds.has(id))) {
    return NextResponse.json({ message: "فهرست حلقه‌ها با ترتیب ارسالی هم‌خوان نیست" }, { status: 400 });
  }

  await db.$transaction(
    ids.map((id, index) =>
      db.group.update({
        where: { id },
        data: { sortOrder: index },
      }),
    ),
  );

  revalidatePath("/circles");
  revalidateTag("circles", { expire: 0 });
  return NextResponse.json({ message: "ترتیب حلقه‌ها ذخیره شد" });
}
