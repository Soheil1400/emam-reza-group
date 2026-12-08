"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import { LogoutButton } from "@/components/admin/logout-button";

type AdminRole = "USER" | "SUB_ADMIN" | "COMMANDER" | "CIRCLE_LEAD" | "EVENT_MANAGER" | "ADMIN";

const adminLinks = [
  { href: "/admin", label: "داشبورد" },
  { href: "/admin/blogs", label: "مدیریت روایت", roles: ["ADMIN", "SUB_ADMIN", "COMMANDER", "CIRCLE_LEAD"] },
  { href: "/admin/users", label: "مدیریت کاربران", roles: ["ADMIN"] },
  { href: "/admin/groups", label: "مدیریت حلقه‌ها", roles: ["ADMIN", "SUB_ADMIN", "COMMANDER", "CIRCLE_LEAD"] },
  {
    href: "/admin/events",
    label: "مدیریت رویدادها",
    roles: ["ADMIN", "SUB_ADMIN", "COMMANDER", "CIRCLE_LEAD", "EVENT_MANAGER"],
  },
  { href: "/admin/galleries", label: "مدیریت گالری", roles: ["ADMIN", "SUB_ADMIN", "COMMANDER", "CIRCLE_LEAD"] },
  { href: "/admin/uploads", label: "آپلود تصویر", roles: ["ADMIN", "SUB_ADMIN", "COMMANDER", "CIRCLE_LEAD"] },
  { href: "/admin/banners", label: "مدیریت بنرها", roles: ["ADMIN", "SUB_ADMIN", "COMMANDER"] },
  { href: "/admin/nohehs", label: "مدیریت نوحه‌ها", roles: ["ADMIN", "SUB_ADMIN", "COMMANDER", "CIRCLE_LEAD"] },
];

export function AdminHeaderNav({ email, role }: { email: string; role: AdminRole }) {
  const [open, setOpen] = useState(false);
  const visibleLinks = adminLinks.filter((link) => !link.roles || link.roles.includes(role));

  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-base font-bold text-emerald-900 md:text-xl">پنل ادمین</h1>
            <p className="truncate text-xs text-zinc-600 md:text-sm">{email}</p>
          </div>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="rounded-lg border border-zinc-300 p-2 md:hidden"
            aria-label="باز و بسته کردن منوی پنل ادمین"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <div className="hidden md:block">
            <LogoutButton />
          </div>
        </div>

        <nav className="mt-3 hidden flex-wrap gap-2 md:flex">
          {visibleLinks.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-lg border border-zinc-300 px-3 py-2 text-sm">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="بستن منوی پنل ادمین"
            className="absolute inset-y-0 left-0 w-[30%] bg-black/40"
            onClick={() => setOpen(false)}
          />
          <nav className="absolute inset-y-0 right-0 w-[70%] overflow-y-auto bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold text-zinc-700">منوی پنل</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-zinc-300 p-1.5"
                aria-label="بستن"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {visibleLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-zinc-300 px-3 py-1.5 text-xs"
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-1">
                <LogoutButton onBeforeSignOut={() => setOpen(false)} />
              </div>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
