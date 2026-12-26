"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import {
  Dialog,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { setHomePosterBlocking } from "@/lib/home-poster-gate";
import { cn } from "@/lib/utils";
import type { HomePosterData } from "@/types/api-festival-icon";

export function HomePosterPopup({ poster }: { poster: HomePosterData }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setHomePosterBlocking(true);
    // Open after hydration so the dialog's aria-hidden does not fight first paint.
    const timerId = window.setTimeout(() => setOpen(true), 200);
    return () => {
      window.clearTimeout(timerId);
      setHomePosterBlocking(false);
    };
  }, [poster.id]);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setHomePosterBlocking(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay
          className={cn(
            "z-[10060] bg-slate-950/70 backdrop-blur-sm",
            "data-open:animate-in data-open:fade-in-0 data-open:duration-300",
            "data-closed:animate-out data-closed:fade-out-0 data-closed:duration-200"
          )}
        />
        <DialogPrimitive.Content
          data-slot="dialog-content"
          data-lenis-prevent
          className={cn(
            "fixed top-1/2 left-1/2 z-[10070] flex w-auto max-w-[min(92vw,560px)] -translate-x-1/2 -translate-y-1/2 flex-col outline-none",
            "max-h-[min(92dvh,100svh)] pointer-events-auto",
            "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-[0.97] data-open:duration-300",
            "data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-[0.97] data-closed:duration-200"
          )}
        >
          <DialogTitle className="sr-only">{poster.name}</DialogTitle>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute -top-2 -right-2 z-10 inline-flex size-9 items-center justify-center rounded-full border border-white/20 bg-white text-slate-700 shadow-lg transition-colors hover:bg-slate-50 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:-top-3 sm:-right-3"
            aria-label="Close poster"
          >
            <X className="size-4" />
          </button>
          {/* Native img keeps GIF animation; next/image can freeze GIF frames. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={poster.imageUrl}
            alt={poster.name}
            className="max-h-[min(88dvh,100svh)] w-auto max-w-[min(92vw,560px)] rounded-2xl object-contain shadow-[0_24px_80px_rgba(15,23,42,0.45)]"
            onError={() => onOpenChange(false)}
          />
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
