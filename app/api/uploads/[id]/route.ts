import { db, withDbRetry } from "@/lib/db";

export const revalidate = 31536000;

type CachedMedia = {
  mimeType: string;
  body: ArrayBuffer;
  cachedAt: number;
};

const MEDIA_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MEDIA_CACHE_MAX_ITEMS = 300;

const globalMediaCache = globalThis as unknown as {
  mediaAssetCache?: Map<string, CachedMedia>;
};

const mediaAssetCache = globalMediaCache.mediaAssetCache ?? new Map<string, CachedMedia>();
globalMediaCache.mediaAssetCache = mediaAssetCache;

function fileExtension(mimeType: string) {
  if (mimeType.includes("wav")) return "wav";
  if (mimeType.includes("mp4") || mimeType.includes("aac")) return "m4a";
  if (mimeType.includes("ogg")) return "ogg";
  return "mp3";
}

function attachmentHeader(name: string, mimeType: string) {
  const base = name.replace(/[\\/:*?"<>|]+/g, " ").trim().slice(0, 80) || "nohe";
  const filename = `${base}.${fileExtension(mimeType)}`;
  return `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`;
}

function mediaResponse(body: ArrayBuffer, mimeType: string, request: Request) {
  const total = body.byteLength;
  const downloadName = new URL(request.url).searchParams.get("download");
  const headers: Record<string, string> = {
    "Content-Type": mimeType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, s-maxage=31536000, stale-while-revalidate=86400, immutable",
  };
  if (downloadName) {
    headers["Content-Disposition"] = attachmentHeader(downloadName, mimeType);
    headers["Content-Length"] = String(total);
    return new Response(body, { status: 200, headers });
  }
  const range = request.headers.get("range");
  if (!range) {
    return new Response(body, {
      status: 200,
      headers: { ...headers, "Content-Length": String(total) },
    });
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
  }

  const start = match[1] ? Number(match[1]) : 0;
  let end = match[2] ? Number(match[2]) : total - 1;
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= total || end < start) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
  }
  end = Math.min(end, total - 1);
  const slice = body.slice(start, end + 1);
  return new Response(slice, {
    status: 206,
    headers: {
      ...headers,
      "Content-Range": `bytes ${start}-${end}/${total}`,
      "Content-Length": String(slice.byteLength),
    },
  });
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const now = Date.now();
  const cached = mediaAssetCache.get(id);

  if (cached && now - cached.cachedAt < MEDIA_CACHE_TTL_MS) {
    return mediaResponse(cached.body, cached.mimeType, request);
  }

  const asset = await withDbRetry(() => db.mediaAsset.findUnique({ where: { id } }));

  if (!asset) {
    return new Response("Not found", { status: 404 });
  }

  const bytes = Uint8Array.from(Buffer.from(asset.data, "base64"));
  const body = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  mediaAssetCache.set(id, {
    mimeType: asset.mimeType,
    body,
    cachedAt: now,
  });

  if (mediaAssetCache.size > MEDIA_CACHE_MAX_ITEMS) {
    const oldestKey = mediaAssetCache.keys().next().value;
    if (oldestKey) {
      mediaAssetCache.delete(oldestKey);
    }
  }

  return mediaResponse(body, asset.mimeType, request);
}
