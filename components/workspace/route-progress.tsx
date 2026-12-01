"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function RouteProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const activeRouteRef = useRef(routeKey);
  const trickleTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  function clearTimers() {
    if (trickleTimerRef.current !== null) {
      window.clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }

  useEffect(() => {
    if (activeRouteRef.current !== routeKey) {
      activeRouteRef.current = routeKey;
      clearTimers();
      const finishTimer = window.setTimeout(() => {
        setProgress(100);
        hideTimerRef.current = window.setTimeout(() => {
          setVisible(false);
          setProgress(0);
        }, 220);
      }, 0);
      return () => window.clearTimeout(finishTimer);
    }
  }, [routeKey]);

  useEffect(() => {
    function handleDocumentClick(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        const nextKey = `${nextUrl.pathname}?${nextUrl.searchParams.toString()}`;
        if (nextKey === activeRouteRef.current) return;

        clearTimers();
        setVisible(true);
        setProgress(22);

        trickleTimerRef.current = window.setInterval(() => {
          setProgress((prev) => {
            if (prev >= 86) return prev;
            const step = prev < 50 ? 10 : prev < 75 ? 5 : 2;
            return Math.min(86, prev + step);
          });
        }, 180);
      } catch {
        // Ignore malformed URLs
      }
    }

    document.addEventListener("click", handleDocumentClick);
    return () => {
      document.removeEventListener("click", handleDocumentClick);
      clearTimers();
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent"
    >
      <div
        className="h-full bg-primary transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
