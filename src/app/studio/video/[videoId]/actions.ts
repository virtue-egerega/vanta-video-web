"use server";

import { refresh } from "next/cache";
import * as studio from "@/lib/studio/data";

export type NoticeState = { error?: string; notice?: string };

export async function approveSceneAction(videoId: string, sceneId: string) {
  await studio.approveScene(videoId, sceneId);
  refresh();
}

export async function redoShotAction(videoId: string, sceneId: string) {
  await studio.redoShot(videoId, sceneId);
  refresh();
}

export async function exportVideoAction(videoId: string): Promise<NoticeState> {
  const result = await studio.exportVideo(videoId);
  return result === null ? { error: "Export isn't available yet." } : {};
}
