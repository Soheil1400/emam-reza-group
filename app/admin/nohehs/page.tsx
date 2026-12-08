import { NohehsManager } from "@/components/admin/nohehs-manager";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminNohehsPage() {
  const categories = await db.noheCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      tracks: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: { id: true, title: true, audioUrl: true },
      },
    },
  });

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold text-zinc-900 md:text-2xl">مدیریت نوحه‌ها</h2>
      <NohehsManager
        initialCategories={categories.map((category) => ({
          id: category.id,
          name: category.name,
          coverImageUrl: category.coverImageUrl,
          tracks: category.tracks,
        }))}
      />
    </section>
  );
}
