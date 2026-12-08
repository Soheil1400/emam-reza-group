"use client";

import { ChevronDown, Download, Pause, Play } from "lucide-react";
import { useRef, useState } from "react";

import { formatFaNumber } from "@/lib/persian";

export type NoheTrackItem = {
  id: string;
  title: string;
  audioUrl: string;
};

export type NoheCategoryItem = {
  id: string;
  name: string;
  coverImageUrl: string;
  tracks: NoheTrackItem[];
};

function downloadHref(track: NoheTrackItem) {
  const parsed = new URL(track.audioUrl, "http://local");
  const params = new URLSearchParams(parsed.search);
  params.set("download", track.title);
  return `${parsed.pathname}?${params.toString()}`;
}

export function NoheLibrary({ categories }: { categories: NoheCategoryItem[] }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  async function toggleTrack(track: NoheTrackItem) {
    const audio = audioRef.current;
    if (!audio) return;

    if (activeId === track.id) {
      if (audio.paused) {
        await audio.play();
      } else {
        audio.pause();
      }
      return;
    }

    audio.src = track.audioUrl;
    setActiveId(track.id);
    await audio.play();
  }

  return (
    <div className="mt-5 grid grid-cols-1 items-start gap-3 md:mt-8 md:grid-cols-3 md:gap-4">
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      {categories.map((category) => {
        const open = openId === category.id;
        return (
          <section key={category.id} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <button
              type="button"
              onClick={() => setOpenId(open ? null : category.id)}
              className="flex w-full items-center gap-3 p-3 text-right md:gap-4 md:p-4"
              aria-expanded={open}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={category.coverImageUrl}
                alt=""
                className="h-16 w-16 shrink-0 rounded-xl object-cover md:h-20 md:w-20"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-zinc-900 md:text-lg">{category.name}</span>
                <span className="mt-1 block text-[11px] text-zinc-500 md:text-xs">
                  {formatFaNumber(category.tracks.length)} نوحه
                </span>
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-zinc-500 transition-transform duration-500 ease-in-out ${open ? "rotate-180" : ""}`}
              />
            </button>

            <div
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-in-out ${
                open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="space-y-2 border-t border-zinc-100 px-3 py-3 md:px-4">
                  {category.tracks.length === 0 ? (
                    <p className="text-xs text-zinc-500 md:text-sm">در این دسته هنوز نوحه‌ای ثبت نشده است.</p>
                  ) : (
                    category.tracks.map((track) => {
                      const playing = isPlaying && activeId === track.id;
                      return (
                        <div
                          key={track.id}
                          className={`flex items-center gap-1 rounded-xl pe-1 ${
                            playing ? "bg-emerald-50" : "hover:bg-zinc-50"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              void toggleTrack(track);
                            }}
                            className={`flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5 text-right text-sm transition ${
                              playing ? "font-semibold text-emerald-800" : "text-zinc-700"
                            }`}
                            aria-pressed={playing}
                          >
                            {playing ? (
                              <Pause className="h-4 w-4 shrink-0 text-emerald-700" />
                            ) : (
                              <Play className="h-4 w-4 shrink-0 text-zinc-400" />
                            )}
                            <span className="min-w-0 flex-1">{track.title}</span>
                          </button>
                          <a
                            href={downloadHref(track)}
                            download
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] text-zinc-500 transition hover:bg-white hover:text-emerald-800 md:text-xs"
                            aria-label={`دانلود ${track.title}`}
                          >
                            <Download className="h-4 w-4" />
                            دانلود
                          </a>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
