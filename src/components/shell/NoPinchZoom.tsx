"use client";

import { useEffect } from "react";

/**
 * iOS Safari ignores `user-scalable=no` / `maximum-scale`, so pinch zoom has to
 * be cancelled through its proprietary gesture events (and multi-touch moves).
 */
export function NoPinchZoom() {
  useEffect(() => {
    const prevent = (e: Event) => e.preventDefault();
    const preventMultiTouch = (e: TouchEvent) => {
      if (e.touches.length > 1) e.preventDefault();
    };
    const opts: AddEventListenerOptions = { passive: false };
    document.addEventListener("gesturestart", prevent, opts);
    document.addEventListener("gesturechange", prevent, opts);
    document.addEventListener("touchmove", preventMultiTouch, opts);
    return () => {
      document.removeEventListener("gesturestart", prevent);
      document.removeEventListener("gesturechange", prevent);
      document.removeEventListener("touchmove", preventMultiTouch);
    };
  }, []);
  return null;
}
