import { Text as MyText } from "@/components";
import { useMainContext } from "@/context/MainContext";
import { useTheme } from "@/hooks";
import { getAudioPlayerInstance, seekAudio } from "@/services/player";
import { usePlayerStore } from "@/stores/playerStore";
import { Feather, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

const formatTime = (seconds: number) => {
  if (!seconds || isNaN(seconds)) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
};

export default function PlayerScreen() {
  const { primaryColor, autoPlay, refreshAllMusics, allMusics } =
    useMainContext();
  const router = useRouter();
  const { customTheme } = useTheme();

  const {
    currentSong,
    isPlaying,
    pause,
    currentIndex,
    queue,
    resume,
    nextSong,
    previousSong,
    favoriteSong,
  } = usePlayerStore();

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [block, setBlock] = useState(false);

  const currentSongRef = useMemo(
    () => allMusics.find((m) => m.id === currentSong?.id) || null,
    [currentSong, allMusics],
  );

  const isFavorite = useMemo(
    () => currentSongRef?.isFavorite === 1,
    [currentSongRef],
  );

  const replay10Sec = () => seekAudio(currentTime - 10);
  const forward10Sec = () => seekAudio(currentTime + 10);
  const toogleFavorite = async () => {
    setBlock(true);
    if (currentSongRef) {
      favoriteSong(currentSongRef);
      await refreshAllMusics();
      console.log(currentSongRef);
    }
    setBlock(false);
    // dar um jeito aqui de mexer na coluna de favorito da musica
  };

  useEffect(() => {
    const player = getAudioPlayerInstance();

    // O evento correto do expo-audio é "playbackStatusUpdate"
    const subscription = player.addListener(
      "playbackStatusUpdate",
      (status) => {
        // Garante que o status tem as propriedades antes de atualizar
        if (status) {
          // expo-audio fornece currentTime e duration em segundos (ou status.position)
          const current = status.currentTime ?? (status as any).position ?? 0;
          const total = status.duration ?? currentSong?.duration ?? 0;

          setCurrentTime(current);
          setDuration(total);

          if (
            status.didJustFinish &&
            autoPlay &&
            !(currentIndex + 1 >= queue.length) // NÃO é a ultima
          )
            nextSong();
        }
      },
    );

    return () => {
      subscription.remove();
    };
  }, [currentSong]);

  if (!currentSongRef) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: customTheme.colors.bgDefault },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Feather
            name="chevron-down"
            size={28}
            color={customTheme.colors.textPrimary}
          />
        </TouchableOpacity>
        <MyText size="md" color="secondary">
          Nenhuma música tocando
        </MyText>
      </View>
    );
  }

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: customTheme.colors.bgDefault },
      ]}
    >
      {/* Botão de Fechar / Minimizar */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Feather
            name="chevron-down"
            size={32}
            color={customTheme.colors.textPrimary}
          />
        </TouchableOpacity>
        <MyText size="xs" bold color="secondary">
          TOCANDO AGORA
        </MyText>
        <View style={{ width: 32 }} />
      </View>

      {/* Capa da Música */}
      <View
        style={[
          styles.artworkContainer,
          { backgroundColor: customTheme.colors.bgDark },
        ]}
      >
        {currentSongRef.img !== undefined ? (
          <Image
            source={{ uri: currentSongRef.img }}
            style={{ width: "100%", height: "100%", borderRadius: 20 }}
          />
        ) : (
          <Feather name="disc" size={140} color={primaryColor} />
        )}
      </View>

      {/* Título e Artista */}
      <View style={styles.infoContainer}>
        <View style={{ flex: 1, marginRight: customTheme.spacing.md }}>
          <MyText size="lg" bold marquee>
            {currentSongRef.title}
          </MyText>
          <MyText size="sm" color="secondary">
            {currentSongRef.artist}
          </MyText>
        </View>
        <View>
          <TouchableOpacity disabled={block} onPress={toogleFavorite}>
            <MaterialIcons
              color={
                isFavorite ? primaryColor : customTheme.colors.textDisabled
              }
              size={customTheme.iconSizes.lg}
              name={`favorite${!isFavorite ? "-outline" : ""}`}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Barra de Progresso */}
      <View style={styles.progressSection}>
        <View
          style={[
            styles.progressBarBg,
            { backgroundColor: "rgba(255,255,255,0.1)" },
          ]}
        >
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${progressPercent}%`,
                backgroundColor: primaryColor,
              },
            ]}
          />
        </View>

        <View style={styles.timeRow}>
          <MyText size="xxs" color="secondary">
            {formatTime(currentTime)}
          </MyText>
          <MyText size="xxs" color="secondary">
            {formatTime(duration)}
          </MyText>
        </View>
      </View>

      {/* Controles de Áudio */}
      <View style={styles.controlsRow}>
        <TouchableOpacity onPress={previousSong}>
          <Ionicons
            name="play-skip-back"
            size={36}
            color={customTheme.colors.textPrimary}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={replay10Sec}>
          <MaterialIcons
            name="replay-10"
            size={32}
            color={customTheme.colors.textPrimary}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => (isPlaying ? pause() : resume())}
          style={[styles.playButton, { backgroundColor: primaryColor }]}
        >
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={40}
            color="#FFF"
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={forward10Sec}>
          <MaterialIcons
            name="forward-10"
            size={32}
            color={customTheme.colors.textPrimary}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={nextSong}>
          <Ionicons
            name="play-skip-forward"
            size={36}
            color={customTheme.colors.textPrimary}
          />
        </TouchableOpacity>
      </View>

      {/* Mais Opcoes */}
      <View style={styles.controlsRow}>
        <TouchableOpacity onPress={() => router.push("/player/queue")}>
          <MaterialIcons
            name="playlist-play"
            size={30}
            color={customTheme.colors.textPrimary}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={previousSong}>
          <Ionicons
            name="shuffle"
            size={30}
            color={customTheme.colors.textPrimary}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={previousSong}>
          <Ionicons
            name="repeat"
            size={30}
            color={customTheme.colors.textPrimary}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={previousSong}>
          <MaterialIcons
            name="playlist-add"
            size={30}
            color={customTheme.colors.textPrimary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  backButton: {
    padding: 4,
  },
  artworkContainer: {
    width: 260,
    height: 260,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
  },
  infoContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
  },
  artist: {
    fontSize: 16,
    marginTop: 6,
  },
  progressSection: {
    width: "100%",
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    width: "100%",
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: "100%",
  },
  playButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
  },
});
