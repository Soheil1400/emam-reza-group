"use client";

import { Music, Pencil, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ImageUrlInput } from "@/components/admin/image-url-input";
import { ImageUrlPreview } from "@/components/ui/image-url-preview";
import { Snackbar } from "@/components/ui/snackbar";
import { formatFaNumber } from "@/lib/persian";

type TrackItem = {
  id: string;
  title: string;
  audioUrl: string;
};

type CategoryItem = {
  id: string;
  name: string;
  coverImageUrl: string;
  tracks: TrackItem[];
};

const MAX_AUDIO_BYTES = 12 * 1024 * 1024;

export function NohehsManager({ initialCategories }: { initialCategories: CategoryItem[] }) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [trackTitles, setTrackTitles] = useState<Record<string, string>>({});
  const [uploadingCategoryId, setUploadingCategoryId] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{
    show: boolean;
    message: string;
    kind: "success" | "error" | "info";
  }>({ show: false, message: "", kind: "info" });

  function showMessage(kind: "success" | "error" | "info", message: string) {
    setSnackbar({ show: true, kind, message });
    setTimeout(() => setSnackbar({ show: false, message: "", kind: "info" }), 3000);
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setCoverImageUrl("");
  }

  async function refreshCategories() {
    const response = await fetch("/api/admin/nohehs");
    const data = (await response.json()) as { categories?: CategoryItem[]; message?: string };
    if (!response.ok) {
      showMessage("error", data.message ?? "دریافت دسته‌ها ناموفق بود");
      return;
    }
    setCategories(data.categories ?? []);
  }

  async function saveCategory() {
    setSaving(true);
    const response = await fetch(editingId ? `/api/admin/nohehs/${editingId}` : "/api/admin/nohehs", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, coverImageUrl }),
    });
    const data = (await response.json()) as { message?: string };
    setSaving(false);
    if (!response.ok) {
      showMessage("error", data.message ?? "ذخیره دسته ناموفق بود");
      return;
    }
    showMessage("success", editingId ? "دسته بروزرسانی شد" : "دسته جدید اضافه شد");
    resetForm();
    await refreshCategories();
    router.refresh();
  }

  async function deleteCategory(id: string) {
    const response = await fetch(`/api/admin/nohehs/${id}`, { method: "DELETE" });
    const data = (await response.json()) as { message?: string };
    if (!response.ok) {
      showMessage("error", data.message ?? "حذف دسته ناموفق بود");
      return;
    }
    showMessage("success", "دسته حذف شد");
    if (editingId === id) resetForm();
    await refreshCategories();
    router.refresh();
  }

  async function addTrack(categoryId: string, file: File | null) {
    const title = trackTitles[categoryId]?.trim() ?? "";
    if (!title) {
      showMessage("error", "نام نوحه را وارد کنید");
      return;
    }
    if (!file) return;
    if (!/\.(mp3|wav|m4a|aac|ogg)$/i.test(file.name) && !file.type.startsWith("audio/")) {
      showMessage("error", "فقط فایل صوتی مجاز است");
      return;
    }
    if (file.size > MAX_AUDIO_BYTES) {
      showMessage("error", "حداکثر حجم فایل صوتی ۱۲ مگابایت است");
      return;
    }

    setUploadingCategoryId(categoryId);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("displayName", `nohe-${title}-${file.name}`);
    const uploadResponse = await fetch("/api/admin/uploads", { method: "POST", body: formData });
    const uploadData = (await uploadResponse.json()) as { url?: string; message?: string };
    if (!uploadResponse.ok || !uploadData.url) {
      setUploadingCategoryId(null);
      showMessage("error", uploadData.message ?? "آپلود فایل صوتی ناموفق بود");
      return;
    }

    const response = await fetch(`/api/admin/nohehs/${categoryId}/tracks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, audioUrl: uploadData.url }),
    });
    const data = (await response.json()) as { message?: string };
    setUploadingCategoryId(null);
    if (!response.ok) {
      showMessage("error", data.message ?? "ثبت نوحه ناموفق بود");
      return;
    }
    setTrackTitles((current) => ({ ...current, [categoryId]: "" }));
    showMessage("success", "نوحه اضافه شد");
    await refreshCategories();
    router.refresh();
  }

  async function deleteTrack(categoryId: string, trackId: string) {
    const response = await fetch(`/api/admin/nohehs/${categoryId}/tracks/${trackId}`, { method: "DELETE" });
    const data = (await response.json()) as { message?: string };
    if (!response.ok) {
      showMessage("error", data.message ?? "حذف نوحه ناموفق بود");
      return;
    }
    showMessage("success", "نوحه حذف شد");
    await refreshCategories();
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold md:text-xl">{editingId ? "ویرایش دسته" : "دسته جدید"}</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-zinc-700">اسم دسته</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-xl border border-zinc-300 px-3 py-2"
            />
          </label>
          <ImageUrlInput
            value={coverImageUrl}
            onChange={setCoverImageUrl}
            label="کاور دسته"
            uploadNamePrefix="nohe-cover"
          />
          <ImageUrlPreview url={coverImageUrl} alt="کاور دسته" className="h-24 w-24 rounded-xl object-cover" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void saveCategory()}
            disabled={saving || !name.trim() || !coverImageUrl}
            className="rounded-xl bg-emerald-700 px-4 py-2 text-sm text-white disabled:opacity-60"
          >
            {saving ? "در حال ذخیره..." : editingId ? "ذخیره تغییرات" : "افزودن دسته"}
          </button>
          {editingId ? (
            <button type="button" onClick={resetForm} className="rounded-xl border border-zinc-300 px-4 py-2 text-sm">
              انصراف
            </button>
          ) : null}
        </div>
      </section>

      <div className="space-y-4">
        {categories.map((category) => (
          <section key={category.id} className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <ImageUrlPreview url={category.coverImageUrl} alt="" className="h-16 w-16 rounded-xl object-cover" />
                <div>
                  <h3 className="text-sm font-bold md:text-lg">{category.name}</h3>
                  <p className="text-xs text-zinc-500">{formatFaNumber(category.tracks.length)} نوحه</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(category.id);
                    setName(category.name);
                    setCoverImageUrl(category.coverImageUrl);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                >
                  <Pencil className="h-4 w-4" />
                  ویرایش
                </button>
                <button
                  type="button"
                  onClick={() => void deleteCategory(category.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-600 px-3 py-2 text-sm text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                  حذف
                </button>
              </div>
            </div>

            <ul className="mt-4 space-y-2">
              {category.tracks.map((track) => (
                <li key={track.id} className="flex items-center justify-between gap-3 rounded-xl bg-zinc-50 px-3 py-2">
                  <span className="inline-flex min-w-0 items-center gap-2 text-sm">
                    <Music className="h-4 w-4 shrink-0 text-emerald-700" />
                    <span className="truncate">{track.title}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => void deleteTrack(category.id, track.id)}
                    className="shrink-0 text-xs text-rose-600"
                  >
                    حذف
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-4 grid gap-2 md:grid-cols-[1fr_auto] md:items-end">
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-zinc-700">اسم نوحه</span>
                <input
                  value={trackTitles[category.id] ?? ""}
                  onChange={(event) => setTrackTitles((current) => ({ ...current, [category.id]: event.target.value }))}
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2"
                />
              </label>
              <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-700 px-4 py-2 text-sm text-emerald-700">
                <Upload className="h-4 w-4" />
                {uploadingCategoryId === category.id ? "در حال آپلود..." : "آپلود MP3"}
                <input
                  type="file"
                  accept="audio/mpeg,audio/mp3,audio/wav,audio/mp4,audio/aac,audio/ogg,.mp3"
                  className="hidden"
                  disabled={uploadingCategoryId === category.id}
                  onChange={(event) => {
                    void addTrack(category.id, event.target.files?.[0] ?? null);
                    event.currentTarget.value = "";
                  }}
                />
              </label>
            </div>
          </section>
        ))}
      </div>
      <Snackbar show={snackbar.show} message={snackbar.message} kind={snackbar.kind} />
    </div>
  );
}
