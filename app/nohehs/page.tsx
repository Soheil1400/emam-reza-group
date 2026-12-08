import type { Metadata } from "next";

import { NoheLibrary, type NoheCategoryItem } from "@/components/nohehs/nohe-library";
import { db, withDbRetry } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = buildPageMetadata({
  title: "نوحه‌ها",
  description: "نوحه‌های گروه فرهنگی امام رضا(ع)، دسته‌بندی‌شده همراه با پخش صوت.",
  canonicalPath: "/nohehs",
});

export default async function NohehsPage() {
  let categories: NoheCategoryItem[] = [];
  let loadFailed = false;

  try {
    const rows = await withDbRetry(() =>
      db.noheCategory.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: {
          tracks: {
            orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            select: { id: true, title: true, audioUrl: true },
          },
        },
      }),
    );
    categories = rows.map((category) => ({
      id: category.id,
      name: category.name,
      coverImageUrl: category.coverImageUrl,
      tracks: category.tracks,
    }));
  } catch (error) {
    loadFailed = true;
    console.error("Nohehs page fetch failed:", error);
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 md:py-10">
      <h1 className="text-xl font-black text-emerald-900 md:text-3xl">نوحه‌ها</h1>
      <p className="mt-2 text-xs text-zinc-600 md:text-sm">دسته‌ها را باز کنید و نوحه را پخش کنید.</p>

      {loadFailed ? (
        <p className="mt-5 rounded-2xl bg-white p-4 text-xs text-zinc-600 shadow-sm md:text-sm">
          بارگذاری نوحه‌ها موقتاً ممکن نیست. لطفاً چند لحظه بعد صفحه را دوباره باز کنید.
        </p>
      ) : categories.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-white p-4 text-xs text-zinc-600 shadow-sm md:text-sm">
          هنوز نوحه‌ای ثبت نشده است.
        </p>
      ) : (
        <NoheLibrary categories={categories} />
      )}
    </main>
  );
}
