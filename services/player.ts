import type { IMusic } from "@/interfaces";
import TrackPlayer, { PlayerCommand, RepeatMode } from "@rntp/player";

let setupPromise: Promise<void> | null = null;

// Idempotente: pode chamar quantas vezes quiser, só roda uma.
export function setupPlayer() {
  if (!setupPromise) {
    setupPromise = (async () => {
      await TrackPlayer.setupPlayer({ contentType: "music" });
      TrackPlayer.setCommands({
        capabilities: [
          PlayerCommand.PlayPause,
          PlayerCommand.Next,
          PlayerCommand.Previous,
        ],
        backwardInterval: 15,
        forwardInterval: 15,
      });
      TrackPlayer.setRepeatMode(RepeatMode.All); // 👈 loop circular na fila, como o seu store fazia
    })().catch((e) => {
      setupPromise = null;
      console.error("Erro no setupPlayer:", e);
    });
  }
  return setupPromise;
}

function toMediaItem(m: IMusic) {
  return {
    mediaId: m.id,
    url: m.url,
    title: m.title || "Tocando música",
    artist: m.artist || "Música local",
    albumTitle: m.album,
    artworkUrl: m.img || undefined,
    duration: m.duration ? m.duration / 1000 : undefined, // segundos; confirme se o seu é ms
  };
}

export async function playAudio(obj: IMusic, queue: IMusic[] = [obj]) {
  try {
    await setupPlayer();
    const list = queue.some((m) => m.id === obj.id) ? queue : [obj];
    const index = list.findIndex((m) => m.id === obj.id);

    TrackPlayer.setMediaItems(list.map(toMediaItem), index);
    TrackPlayer.play();
  } catch (error) {
    console.error("Erro ao iniciar reprodução:", error);
  }
}

export function resumeAudio() {
  TrackPlayer.play();
}

export function pauseAudio() {
  TrackPlayer.pause();
}

export function seekAudio(seconds: number) {
  TrackPlayer.seekTo(seconds);
}

export function nextAudio() {
  TrackPlayer.skipToNext(); // 👈 novo
}

export function previousAudio() {
  TrackPlayer.skipToPrevious(); // 👈 novo
}

export function stopAudio() {
  TrackPlayer.stop();
  TrackPlayer.clear();
}
