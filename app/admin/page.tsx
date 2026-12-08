import Link from "next/link";

import { requireAdmin } from "@/lib/admin";
import { db, withDbRetry } from "@/lib/db";
import { formatFaNumber } from "@/lib/persian";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireAdmin();
  const isEventsOnlyManager = session.user.role === "EVENT_MANAGER";

  if (isEventsOnlyManager) {
    let eventsCount = 0;
    let loadFailed = false;
    try {
      eventsCount = await withDbRetry(() => db.event.count());
    } catch (error) {
      loadFailed = true;
      console.error("Admin events count failed:", error);
    }

    return (
      <section className="space-y-6">
        <h2 className="text-lg font-bold text-zinc-900 md:text-2xl">داشبورد</h2>
        {loadFailed ? (
          <p className="rounded-2xl bg-white p-4 text-xs text-zinc-600 shadow-sm md:text-sm">
            بارگذاری داشبورد موقتاً ممکن نیست. لطفاً چند لحظه بعد صفحه را دوباره باز کنید.
          </p>
        ) : null}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-zinc-500">کل رویدادها</p>
            <p className="mt-2 text-2xl font-black text-emerald-800 md:text-3xl">{formatFaNumber(eventsCount)}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/events" className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-medium text-white">
            مدیریت رویدادها
          </Link>
        </div>
      </section>
    );
  }

  let usersCount = 0;
  let blogsCount = 0;
  let publishedBlogsCount = 0;
  let eventsCount = 0;
  let galleriesCount = 0;
  let loadFailed = false;

  try {
    const [row] = await withDbRetry(() =>
      db.$queryRaw<
        Array<{
          users: number;
          blogs: number;
          published: number;
          events: number;
          galleries: number;
        }>
      >`
        SELECT
          (SELECT COUNT(*)::int FROM "User") AS users,
          (SELECT COUNT(*)::int FROM "BlogPost") AS blogs,
          (SELECT COUNT(*)::int FROM "BlogPost" WHERE "isPublished" = true) AS published,
          (SELECT COUNT(*)::int FROM "Event") AS events,
          (SELECT COUNT(*)::int FROM "Gallery") AS galleries
      `,
    );
    usersCount = Number(row?.users ?? 0);
    blogsCount = Number(row?.blogs ?? 0);
    publishedBlogsCount = Number(row?.published ?? 0);
    eventsCount = Number(row?.events ?? 0);
    galleriesCount = Number(row?.galleries ?? 0);
  } catch (error) {
    loadFailed = true;
    console.error("Admin dashboard counts failed:", error);
  }

  return (
    <section className="space-y-6">
      <h2 className="text-lg font-bold text-zinc-900 md:text-2xl">داشبورد</h2>
      {loadFailed ? (
        <p className="rounded-2xl bg-white p-4 text-xs text-zinc-600 shadow-sm md:text-sm">
          بارگذاری داشبورد موقتاً ممکن نیست. لطفاً چند لحظه بعد صفحه را دوباره باز کنید.
        </p>
      ) : null}
      <div className="grid gap-4 md:grid-cols-5">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-zinc-500">کل کاربران</p>
          <p className="mt-2 text-2xl font-black text-emerald-800 md:text-3xl">{formatFaNumber(usersCount)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-zinc-500">کل روایت‌ها</p>
          <p className="mt-2 text-2xl font-black text-emerald-800 md:text-3xl">{formatFaNumber(blogsCount)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-zinc-500">روایت منتشرشده</p>
          <p className="mt-2 text-2xl font-black text-emerald-800 md:text-3xl">{formatFaNumber(publishedBlogsCount)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-zinc-500">کل رویدادها</p>
          <p className="mt-2 text-2xl font-black text-emerald-800 md:text-3xl">{formatFaNumber(eventsCount)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-zinc-500">کل گالری‌ها</p>
          <p className="mt-2 text-2xl font-black text-emerald-800 md:text-3xl">{formatFaNumber(galleriesCount)}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/admin/blogs/new" className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-medium text-white">
          ایجاد روایت جدید
        </Link>
        <Link href="/admin/users" className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium">
          مدیریت کاربران
        </Link>
        <Link href="/admin/groups" className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium">
          مدیریت حلقه‌ها
        </Link>
        <Link href="/admin/events" className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium">
          مدیریت رویدادها
        </Link>
        <Link href="/admin/galleries" className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium">
          مدیریت گالری
        </Link>
        <Link href="/admin/uploads" className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium">
          آپلود تصویر
        </Link>
        <Link href="/admin/banners" className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium">
          مدیریت بنرها
        </Link>
        <Link href="/admin/nohehs" className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium">
          مدیریت نوحه‌ها
        </Link>
      </div>
    </section>
  );
}
