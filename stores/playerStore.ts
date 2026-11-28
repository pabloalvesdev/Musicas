import { IMusic } from "@/interfaces";
import { toggleFavorite } from "@/services/files";
import {
  nextAudio,
  pauseAudio,
  playAudio,
  previousAudio,
  resumeAudio,
  seekAudio,
} from "@/services/player";
import { create } from "zustand";

interface PlayerState {
  currentSong: IMusic | null;
  isPlaying: boolean;
  queue: IMusic[];
  currentIndex: number;

  // Ações
  play: (song: IMusic) => void;
  pause: () => void;
  resume: () => void;
  nextSong: () => void;
  previousSong: () => void;
  setQueue: (songs: IMusic[]) => void;
  seek: (seconds: number) => void;
  favoriteSong: (song: IMusic) => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentSong: null,
  isPlaying: false,
  queue: [],
  currentIndex: -1,

  // Toca uma música específica
  play: (song: IMusic) => {
    const { queue } = get();
    const index = queue.findIndex((item) => item.id === song.id);

    set({
      currentSong: song,
      isPlaying: true,
      currentIndex: index !== -1 ? index : get().currentIndex,
    });

    // Chama o áudio nativo no player.ts
    playAudio(song, queue);
  },

  // Pausa a reprodução
  pause: () => {
    pauseAudio();
    set({ isPlaying: false });
  },

  // Retoma a reprodução
  resume: () => {
    resumeAudio();
    set({ isPlaying: true });
  },

  nextSong: () => {
    if (get().queue.length === 0) return;
    nextAudio(); // o currentSong/currentIndex são atualizados pelo hook de sincronização
  },

  previousSong: () => {
    if (get().queue.length === 0) return;
    previousAudio();
  },
  // Define a lista/fila atual
  setQueue: (songs: IMusic[]) => {
    set({ queue: songs });
  },

  // Salta para um ponto da música (Seek)
  seek: (seconds: number) => {
    seekAudio(seconds);
  },

  // Marca / Desmarca favorito
  favoriteSong: (song: IMusic) => {
    toggleFavorite(song);
  },
}));
