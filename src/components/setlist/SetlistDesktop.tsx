"use client";

import { useSetlistStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { SetlistDetail, SetlistIndex, useSetlistNavStore } from "./SetlistParts";

// Desktop: fills DesktopShell's [196px_1fr_400px] grid — the open set list
// (default: the active one) in the main pane, the index in the right panel.
export function SetlistDesktop() {
  const t = useT().setlist;
  const openId = useSetlistNavStore((s) => s.openId);
  const setlists = useSetlistStore((s) => s.setlists);
  const activeId = useSetlistStore((s) => s.activeId);
  const list =
    setlists.find((l) => l.id === openId) ?? setlists.find((l) => l.id === activeId) ?? setlists[0];

  return (
    <>
      {list ? (
        <SetlistDetail key={list.id} list={list} />
      ) : (
        <div className="flex flex-col px-[22px] py-8">
          <div className="font-mono-rf text-[10px] tracking-[.14em] text-neutral-600">{t.noSetListOpen}</div>
          <p className="mt-1 max-w-[320px] text-sm text-neutral-700">
            {t.createOnRight}
          </p>
        </div>
      )}
      <div className="flex min-h-0 flex-col border-l-2 border-ink">
        <SetlistIndex highlightId={list?.id} />
      </div>
    </>
  );
}
