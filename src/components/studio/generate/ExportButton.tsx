"use client";

import { useActionState } from "react";
import { exportVideoAction, type NoticeState } from "@/app/studio/video/[videoId]/actions";

export function ExportButton({ videoId, ready }: { videoId: string; ready: boolean }) {
  const [state, action, pending] = useActionState<NoticeState>(exportVideoAction.bind(null, videoId), {});
  return (
    <form action={action} className="flex flex-col items-end gap-1">
      <button
        type="submit"
        disabled={!ready || pending}
        className="rounded-lg bg-lime px-4 py-2 text-sm font-semibold whitespace-nowrap text-ink transition-colors hover:bg-lime-hover disabled:cursor-not-allowed disabled:border disabled:border-line disabled:bg-panel disabled:text-zinc-400"
      >
        {ready ? (pending ? "Exporting…" : "Export film") : "Export film · after render"}
      </button>
      {state.error && <p role="alert" className="text-xs text-red-400">{state.error}</p>}
    </form>
  );
}
