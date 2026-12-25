import { NextResponse } from "next/server";
import { getApiOrigin } from "@/lib/media-url";
import { makeFestivalGifTransparent } from "@/lib/festival-icon-transparent";
import { getFestivalIconSection } from "@/services/homepage.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CachedIcon = {
  key: string;
  body: Uint8Array;
  contentType: string;
};

let cachedIcon: CachedIcon | null = null;

function absoluteMediaUrl(path: string): string {
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:")
  ) {
    return path;
  }
  if (path.startsWith("/")) return `${getApiOrigin()}${path}`;
  return `${getApiOrigin()}/${path}`;
}

export async function GET() {
  const icon = await getFestivalIconSection();
  if (!icon) {
    return new NextResponse(null, { status: 404 });
  }

  if (cachedIcon?.key === icon.iconUrl) {
    return new NextResponse(Buffer.from(cachedIcon.body), {
      headers: {
        "Content-Type": cachedIcon.contentType,
        "Cache-Control": "public, max-age=0, must-revalidate",
      },
    });
  }

  try {
    const source = await fetch(absoluteMediaUrl(icon.iconUrl), {
      cache: "no-store",
    });
    if (!source.ok) {
      return new NextResponse(null, { status: 502 });
    }

    const original = new Uint8Array(await source.arrayBuffer());
    const contentType = source.headers.get("content-type") || "image/gif";
    let body: Uint8Array = original;
    let type = contentType;

    try {
      const processed = makeFestivalGifTransparent(original);
      if (processed !== original) {
        body = new Uint8Array(processed);
        type = "image/gif";
      }
    } catch (error) {
      console.error("[festival-icon] Failed to make background transparent:", error);
    }

    cachedIcon = { key: icon.iconUrl, body, contentType: type };
    return new NextResponse(Buffer.from(body), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=0, must-revalidate",
      },
    });
  } catch (error) {
    console.error("[festival-icon] Failed to load festival icon:", error);
    return new NextResponse(null, { status: 502 });
  }
}
