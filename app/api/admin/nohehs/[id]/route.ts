import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";

import { canManageNohehs } from "@/lib/admin-permissions";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { noheCategoryUpdateSchema } from "@/lib/validations";

async function ensureNoheAdmin() {
  const session = await getServerSession(authOptions);
  return canManageNohehs(session?.user.role);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await ensureNoheAdmin())) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const payload = await request.json();
  const parsed = noheCategoryUpdateSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "اطلاعات دسته نامعتبر است" },
      { status: 400 },
    );
  }

  const { id } = await context.params;
  const category = await db.noheCategory.update({
    where: { id },
    data: parsed.data,
  });
  revalidatePath("/nohehs");
  return NextResponse.json({ category, message: "دسته بروزرسانی شد" });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await ensureNoheAdmin())) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const { id } = await context.params;
  await db.noheCategory.delete({ where: { id } });
  revalidatePath("/nohehs");
  return NextResponse.json({ message: "دسته حذف شد" });
}
