"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useScholarshipCms } from "@/components/common/scholarship-cms-provider";
import {
  isHomePosterBlocking,
  subscribeHomePosterGate,
} from "@/lib/home-poster-gate";

/** localStorage key — timestamp (ms) when the modal was last shown or dismissed */
export const SCHOLARSHIP_MODAL_LAST_SHOWN_KEY = "eleveiim_scholarship_last_shown";

/** Paths where the promotional modal should not appear */
const SKIP_PATHS = [
  "/scholarship",
  "/future-leaders-scholarship",
  "/free-ai-foundation-course-for-1-lac-students",
];

/** Matches admin CMS validation — never treat 0/invalid as “reopen immediately”. */
const MIN_INTERVAL_MS = 10_000;
const DEFAULT_INTERVAL_MS = 120_000;
const DEFAULT_DELAY_MS = 900;

function getLastShown(): number {
  if (typeof window === "undefined") return 0;
  const raw = localStorage.getItem(SCHOLARSHIP_MODAL_LAST_SHOWN_KEY);
  const parsed = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(parsed) ? parsed : 0;
}

function markLastShown() {
  localStorage.setItem(SCHOLARSHIP_MODAL_LAST_SHOWN_KEY, String(Date.now()));
}

/**
 * Runs `callback` once the page has loaded and the main thread is idle.
 * Opening the Radix dialog marks the rest of the page `aria-hidden`; doing that
 * before React finishes hydrating those sections causes a hydration mismatch.
 */
function afterPageSettles(callback: () => void): () => void {
  let cancelled = false;
  let idleId: number | null = null;
  let fallbackId: number | null = null;

  const runWhenIdle = () => {
    if (cancelled) return;
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(() => !cancelled && callback(), {
        timeout: 3000,
      });
    } else {
      fallbackId = window.setTimeout(() => !cancelled && callback(), 300);
    }
  };

  if (document.readyState === "complete") runWhenIdle();
  else window.addEventListener("load", runWhenIdle, { once: true });

  return () => {
    cancelled = true;
    window.removeEventListener("load", runWhenIdle);
    if (idleId !== null) window.cancelIdleCallback(idleId);
    if (fallbackId !== null) window.clearTimeout(fallbackId);
  };
}

function resolveIntervalMs(raw: number | undefined): number {
  if (!Number.isFinite(raw) || raw === undefined || raw <= 0) {
    return DEFAULT_INTERVAL_MS;
  }
  return Math.max(raw, MIN_INTERVAL_MS);
}

function resolveDelayMs(raw: number | undefined): number {
  if (!Number.isFinite(raw) || raw === undefined || raw < 0) {
    return DEFAULT_DELAY_MS;
  }
  return raw;
}

/**
 * Coordinates scholarship modal timing using CMS interval/delay settings.
 */
export function useScholarshipModal() {
  const pathname = usePathname();
  const { modal } = useScholarshipCms();
  const shouldSkip =
    !modal.enabled || SKIP_PATHS.some((path) => pathname.startsWith(path));

  const initialDelayMs = resolveDelayMs(modal.initialDelayMs);
  const intervalMs = resolveIntervalMs(modal.intervalMs);

  const [isOpen, setIsOpen] = useState(false);
  const isOpenRef = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const initialTimerRef = useRef<number | null>(null);

  const canShowAgain = useCallback(() => {
    return Date.now() - getLastShown() >= intervalMs;
  }, [intervalMs]);

  const openModal = useCallback(() => {
    if (shouldSkip || isOpenRef.current || isHomePosterBlocking()) return;
    isOpenRef.current = true;
    setIsOpen(true);
    markLastShown();
  }, [shouldSkip]);

  const closeModal = useCallback(() => {
    isOpenRef.current = false;
    setIsOpen(false);
    markLastShown();
  }, []);

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (open) openModal();
      else closeModal();
    },
    [openModal, closeModal]
  );

  useEffect(() => {
    if (shouldSkip) {
      setIsOpen(false);
      isOpenRef.current = false;
      return;
    }

    const tryOpen = () => {
      if (!isOpenRef.current && canShowAgain() && !isHomePosterBlocking()) {
        openModal();
      }
    };

    let posterRetryId: number | null = null;

    const cancelSettle = afterPageSettles(() => {
      initialTimerRef.current = window.setTimeout(() => {
        initialTimerRef.current = null;
        tryOpen();
      }, initialDelayMs);

      intervalRef.current = setInterval(() => {
        tryOpen();
      }, intervalMs);
    });

    const unsubscribePoster = subscribeHomePosterGate(() => {
      if (isHomePosterBlocking()) return;
      if (posterRetryId !== null) window.clearTimeout(posterRetryId);
      posterRetryId = window.setTimeout(() => {
        posterRetryId = null;
        tryOpen();
      }, 350);
    });

    return () => {
      cancelSettle();
      unsubscribePoster();
      if (posterRetryId !== null) {
        window.clearTimeout(posterRetryId);
        posterRetryId = null;
      }
      if (initialTimerRef.current !== null) {
        window.clearTimeout(initialTimerRef.current);
        initialTimerRef.current = null;
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [shouldSkip, openModal, initialDelayMs, intervalMs, canShowAgain]);

  return {
    isOpen,
    openModal,
    closeModal,
    onOpenChange,
  };
}

/** @deprecated use modal.intervalMs from CMS */
export const SCHOLARSHIP_MODAL_INTERVAL_MS = 2 * 60 * 1000;
