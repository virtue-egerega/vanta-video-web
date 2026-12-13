"use client";

import { useEffect, useState, useTransition } from "react";
import {
  askVantaAction,
  createVideoAction,
  reviewScriptAction,
} from "@/app/studio/video/new/actions";
import { applyNoteEffect } from "@/lib/studio/script";
import type { Review, Script } from "@/lib/studio/types";
import { ScriptEditor } from "./editor/ScriptEditor";
import { CoDirector } from "./review/CoDirector";
import { ReviewStats } from "./review/ReviewStats";
import { ScriptDocument } from "./review/ScriptDocument";
import { StudioHeader, type StudioStep } from "./StudioHeader";

/**
 * Write script → Review with Vanta, for a film that doesn't exist yet.
 * Everything here lives in the browser; the film is created (and gets its id)
 * only when the script is locked for generation.
 */
export function NewFilmStudio({ initialScript }: { initialScript: Script }) {
  const [script, setScript] = useState(initialScript);
  const [initialJson] = useState(() => JSON.stringify(initialScript));
  const [step, setStep] = useState<Exclude<StudioStep, "generate">>("script");
  const [review, setReview] = useState<Review | null>(null);
  const [version, setVersion] = useState(0);
  const [changesApplied, setChangesApplied] = useState(0);
  const [sendResult, setSendResult] = useState<{ problems?: string[]; error?: string }>({});
  const [lockResult, setLockResult] = useState<{ problems?: string[]; error?: string }>({});
  const [sending, startSending] = useTransition();
  const [locking, startLocking] = useTransition();

  // Nothing is stored until the film is created, so warn before leaving with work on the page.
  const hasWork = review !== null || JSON.stringify(script) !== initialJson;
  useEffect(() => {
    if (!hasWork) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasWork]);

  function goTo(next: Exclude<StudioStep, "generate">) {
    setStep(next);
    window.scrollTo({ top: 0 });
  }

  function sendForReview() {
    setSendResult({});
    startSending(async () => {
      const result = await reviewScriptAction(script);
      if (!result.review) {
        setSendResult(result);
        return;
      }
      const fresh = result.review;
      // Keep the conversation going across review rounds.
      setReview((previous) => ({ ...fresh, messages: [...(previous?.messages ?? []), ...fresh.messages] }));
      setVersion((v) => v + 1);
      setChangesApplied(0);
      goTo("review");
    });
  }

  function resolveNote(noteId: string, actionId: string) {
    const note = review?.notes.find((n) => n.id === noteId);
    const action = note?.actions.find((a) => a.id === actionId);
    if (!note || !action || note.resolution) return;
    if (action.effect) {
      const effect = action.effect;
      setScript((s) => applyNoteEffect(s, effect));
      setChangesApplied((n) => n + 1);
    }
    setReview((r) => r && { ...r, notes: r.notes.map((n) => (n.id === noteId ? { ...n, resolution: action.label } : n)) });
  }

  async function ask(question: string) {
    const history = review?.messages ?? [];
    const asked = { id: `user-${Date.now()}`, from: "user" as const, text: question };
    setReview((r) => r && { ...r, messages: [...r.messages, asked] });
    const result = await askVantaAction({ script, history, question });
    if (result.reply) {
      const reply = result.reply;
      setReview((r) => r && { ...r, messages: [...r.messages, reply] });
    }
    return { error: result.error, notice: result.notice };
  }

  function lockAndGenerate() {
    setLockResult({});
    startLocking(async () => {
      // On success this navigates to the new film's page.
      const result = await createVideoAction(script, Math.max(version, 1));
      setLockResult(result);
    });
  }

  const subtitle =
    version === 0
      ? "New film · not saved"
      : step === "review" && changesApplied > 0
        ? `Script v${version} · ${changesApplied} ${changesApplied === 1 ? "change" : "changes"} applied`
        : `Script v${version} · ${step === "review" ? "In review" : "Editing"}`;

  return (
    <>
      <StudioHeader
        title={script.brief.title}
        subtitle={subtitle}
        step={step}
        reachable={review ? ["script", "review"] : ["script"]}
        onSelectStep={(next) => next !== "generate" && goTo(next)}
        action={
          step === "review" && (
            <div className="flex flex-col items-end gap-1">
              <button
                type="button"
                onClick={lockAndGenerate}
                disabled={locking}
                className="rounded-lg bg-lime px-4 py-2 text-sm font-semibold whitespace-nowrap text-ink transition-colors hover:bg-lime-hover disabled:cursor-wait disabled:opacity-70"
              >
                {locking ? "Creating your film…" : <>Lock script & generate <span aria-hidden="true">→</span></>}
              </button>
              {(lockResult.error || lockResult.problems) && (
                <p role="alert" className="text-xs text-red-400">
                  {lockResult.error ?? lockResult.problems?.join(" ")}
                </p>
              )}
            </div>
          )
        }
      />

      {step === "script" || !review ? (
        <ScriptEditor
          script={script}
          setScript={setScript}
          onSendForReview={sendForReview}
          sending={sending}
          problems={sendResult.problems}
          error={sendResult.error}
        />
      ) : (
        <div className="grid gap-6 px-5 py-6 sm:px-8 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            <ReviewStats script={script} review={review} />
            <ScriptDocument script={script} notes={review.notes} />
          </div>
          <div className="xl:sticky xl:top-6 xl:self-start">
            <CoDirector review={review} scenes={script.scenes} onResolve={resolveNote} onAsk={ask} />
          </div>
        </div>
      )}
    </>
  );
}
