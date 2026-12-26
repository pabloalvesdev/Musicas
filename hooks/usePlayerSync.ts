import { useMainContext } from "@/context/MainContext";
import { usePlayerStore } from "@/stores/playerStore";
import TrackPlayer, {
  Event,
  useActiveMediaItem,
  useIsPlaying,
} from "@rntp/player";
import { useEffect, useRef } from "react";

export function usePlayerSync() {
  const track = useActiveMediaItem();
  const playing = useIsPlaying();
  const { autoPlay } = useMainContext();

  const autoPlayRef = useRef(autoPlay);
  const prevIndexRef = useRef<number | null>(null);

  // Mantém o valor mais recente do autoPlay acessível dentro do listener
  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);
  // Música atual mudou (por qualquer motivo): reflete no store
  useEffect(() => {
    if (!track?.mediaId) return;

    const { queue, currentSong } = usePlayerStore.getState();
    if (currentSong?.id === track.mediaId) return;

    const index = queue.findIndex((m) => m.id === track.mediaId);
    if (index === -1) return;

    usePlayerStore.setState({ currentSong: queue[index], currentIndex: index });
  }, [track?.mediaId]);

  // Tocando/pausado mudou: reflete no store
  useEffect(() => {
    usePlayerStore.setState({ isPlaying: playing });
  }, [playing]);

  // 👇 AutoPlay: a faixa acabou e o player avançou sozinho
  useEffect(() => {
    const sub = TrackPlayer.addEventListener(
      Event.MediaItemTransition,
      ({ index, reason }) => {
        const prev = prevIndexRef.current;
        prevIndexRef.current = typeof index === "number" ? index : null;

        if (reason !== "auto") return; // ignora cliques, seek e troca de fila

        // Voltou ao começo da fila = acabou a última música
        const wrapped =
          prev !== null && typeof index === "number" && index <= prev;

        if (!autoPlayRef.current || wrapped) TrackPlayer.pause();
      },
    );
    return () => sub.remove();
  }, []);
}
