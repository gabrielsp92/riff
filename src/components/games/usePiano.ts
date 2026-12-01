"use client";

import { useEffect, useState } from "react";
import { getPianoStatus, onPianoStatus, PianoStatus } from "@/lib/ear/sampler";

/** Live piano-sample loading status (shared across components). */
export function usePiano(): { status: PianoStatus; progress: number } {
  const [state, setState] = useState(() => ({ status: getPianoStatus(), progress: 0 }));
  useEffect(() => onPianoStatus((status, progress) => setState({ status, progress })), []);
  return state;
}
