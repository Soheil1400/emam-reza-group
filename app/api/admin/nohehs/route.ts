import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";

import { canManageNohehs } from "@/lib/admin-permissions";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { noheCategorySchema } from "@/lib/validations";

async function ensureNoheAdmin() {
  const session = await getServerSession(authOptions);
  return canManageNohehs(session?.user.role);
}

export async function GET() {
  if (!(await ensureNoheAdmin())) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const categories = await db.noheCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      tracks: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
    },
  });

  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  if (!(await ensureNoheAdmin())) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const payload = await request.json();
  const parsed = noheCategorySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "اطلاعات دسته نامعتبر است" },
      { status: 400 },
    );
  }

  const last = await db.noheCategory.aggregate({ _max: { sortOrder: true } });
  const category = await db.noheCategory.create({
    data: {
      ...parsed.data,
      sortOrder: (last._max.sortOrder ?? -1) + 1,
    },
    include: { tracks: true },
  });
  revalidatePath("/nohehs");
  return NextResponse.json({ category }, { status: 201 });
}
