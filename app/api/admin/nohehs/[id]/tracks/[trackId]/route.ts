import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";

import { canManageNohehs } from "@/lib/admin-permissions";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

async function ensureNoheAdmin() {
  const session = await getServerSession(authOptions);
  return canManageNohehs(session?.user.role);
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string; trackId: string }> }) {
  if (!(await ensureNoheAdmin())) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const { id, trackId } = await context.params;
  const deleted = await db.noheTrack.deleteMany({ where: { id: trackId, categoryId: id } });
  if (deleted.count === 0) {
    return NextResponse.json({ message: "نوحه پیدا نشد" }, { status: 404 });
  }
  revalidatePath("/nohehs");
  return NextResponse.json({ message: "نوحه حذف شد" });
}
