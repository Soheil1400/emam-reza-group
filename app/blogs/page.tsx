import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import Link from "next/link";
import { CalendarDays, UserRound } from "lucide-react";

import { db, withDbRetry } from "@/lib/db";
import { formatFaDate } from "@/lib/persian";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = buildPageMetadata({
  title: "همه روایت‌ها",
  description: "فهرست کامل روایت‌های منتشرشده گروه فرهنگی امام رضا(ع).",
  canonicalPath: "/blogs",
});

const getCachedBlogs = unstable_cache(
  async () =>
    withDbRetry(() =>
      db.blogPost.findMany({
        where: { isPublished: true },
        orderBy: { publishedAt: "desc" },
        include: {
          author: {
            select: { firstName: true, lastName: true },
          },
        },
      }),
    ),
  ["public-blogs-list-cover"],
  { revalidate: 300 },
);

export default async function BlogsPage() {
  let blogs: Awaited<ReturnType<typeof getCachedBlogs>> = [];
  let loadFailed = false;
  try {
    blogs = await getCachedBlogs();
  } catch (error) {
    loadFailed = true;
    console.error("Blogs page data fetch failed:", error);
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 md:py-10">
      <h1 className="text-xl font-black text-emerald-900 md:text-3xl">همه روایت‌ها</h1>
      <p className="mt-2 text-xs text-zinc-600 md:text-sm">فهرست کامل روایت‌های منتشرشده حلقه فرهنگی.</p>
      {loadFailed ? (
        <p className="mt-5 rounded-2xl bg-white p-4 text-xs text-zinc-600 shadow-sm md:mt-8 md:p-6 md:text-sm">
          بارگذاری روایت‌ها موقتاً ممکن نیست. لطفاً چند لحظه بعد صفحه را دوباره باز کنید.
        </p>
      ) : null}

      <section className="mt-5 grid gap-3 md:mt-8 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {blogs.map((blog) => (
          <Link
            key={blog.id}
            href={`/blog/${blog.slug}`}
            className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:border-emerald-600 hover:shadow-md"
          >
            {blog.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={blog.coverImageUrl} alt={blog.title} className="h-40 w-full object-cover md:h-48" />
            ) : null}
            <div className="p-4 md:p-5">
            <h2 className="text-sm font-semibold text-zinc-900 md:text-xl">{blog.title}</h2>
            <p className="mt-2 line-clamp-3 text-xs text-zinc-600 md:text-sm">{blog.excerpt ?? "بدون خلاصه"}</p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-500 md:mt-4 md:text-xs">
              <p className="inline-flex items-center gap-1">
                <UserRound className="h-3.5 w-3.5" />
                {blog.author ? `${blog.author.firstName} ${blog.author.lastName}` : "ادمین سایت"}
              </p>
              <p className="inline-flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" />
                {formatFaDate(blog.publishedAt ?? blog.createdAt)}
              </p>
            </div>
            </div>
          </Link>
        ))}
      </section>

      {blogs.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-white p-4 text-xs text-zinc-600 shadow-sm md:mt-8 md:p-6 md:text-sm">هیچ روایتی منتشر نشده است.</p>
      ) : null}
    </main>
  );
}
