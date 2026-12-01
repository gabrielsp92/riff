"use client";

import { useSetlistStore } from "@/lib/store";
import { SetlistDetail, SetlistIndex, useSetlistNavStore } from "./SetlistParts";

// Mobile: the index of set lists, or one open set list full-screen.
export function SetlistMobile() {
  const openId = useSetlistNavStore((s) => s.openId);
  const open = useSetlistNavStore((s) => s.open);
  const list = useSetlistStore((s) => s.setlists.find((l) => l.id === openId));

  if (list) return <SetlistDetail key={list.id} list={list} onBack={() => open(null)} />;
  return <SetlistIndex />;
}
