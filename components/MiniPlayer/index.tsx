import { useMainContext } from "@/context/MainContext";
import { useTheme } from "@/hooks";
import { usePlayerStore } from "@/stores/playerStore";
import { Feather } from "@expo/vector-icons";
import { useProgress } from "@rntp/player";
import { useRouter } from "expo-router";
import {
  Image,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Text from "../Text";

export default function MiniPlayer() {
  const router = useRouter();
  const { customTheme } = useTheme();
  const { autoPlay, primaryColor } = useMainContext();

  const {
    currentSong,
    currentIndex,
    queue,
    isPlaying,
    pause,
    resume,
    nextSong,
  } = usePlayerStore();

  const { position, duration: nativeDuration } = useProgress();
  const duration =
    nativeDuration || (currentSong?.duration ? currentSong.duration / 1000 : 0);

  const progressPercent =
    currentSong && duration > 0 ? (position / duration) * 100 : 0;
  const handleContainerPress = () => {
    // Só navega para o player expandido se houver uma música selecionada
    if (currentSong) {
      router.push("/player");
    }
  };

  return (
    <Pressable
      onPress={handleContainerPress}
      style={[
        styles.container,
        {
          backgroundColor: customTheme.colors.bgDefault,
          borderColor: customTheme.colors.bgDark,
        },
      ]}
    >
      {/* 1. Progressbar Fina no Topo */}
      <View style={styles.progressBarBackground}>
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

      <View style={styles.contentRow}>
        {/* 2. Ícone da Música / Artwork Placeholder */}
        <View
          style={[
            styles.coverPlaceholder,
            { backgroundColor: customTheme.colors.bgDefault },
          ]}
        >
          {currentSong && currentSong.img !== undefined ? (
            <Image
              source={{ uri: currentSong.img }}
              style={{ width: "100%", height: "100%" }}
            />
          ) : (
            <Feather
              name="music"
              size={20}
              color={
                currentSong
                  ? customTheme.primaryColor
                  : customTheme.colors.textSecondary
              }
            />
          )}
        </View>

        {/* 3. Título e Artista (Com estado Padrão) */}
        <View style={styles.textSection}>
          <Text marquee size="sm">
            {currentSong ? currentSong.title : "Nenhuma música em execução"}
          </Text>
          <Text size="xs" color="secondary">
            {currentSong
              ? currentSong.artist
              : "Selecione uma faixa para ouvir"}
          </Text>
        </View>

        {/* 4. Ações Rápidas */}
        <View style={styles.actionsRow}>
          {/* Play / Pause */}
          <TouchableOpacity
            disabled={!currentSong}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            onPress={() => (isPlaying ? pause() : resume())}
            style={[styles.actionButton, !currentSong && { opacity: 0.4 }]}
          >
            <Feather
              name={isPlaying ? "pause" : "play"}
              size={22}
              color={customTheme.colors.textPrimary}
            />
          </TouchableOpacity>

          {/* Avançar Próxima Música */}
          <TouchableOpacity
            disabled={!currentSong}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            onPress={nextSong}
            style={[styles.actionButton, !currentSong && { opacity: 0.4 }]}
          >
            <Feather
              name="skip-forward"
              size={22}
              color={customTheme.colors.textPrimary}
            />
          </TouchableOpacity>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 60,
    width: "100%",
    borderTopWidth: 1,
    justifyContent: "center",
    overflow: "hidden",
  },
  progressBarBackground: {
    height: 2,
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.08)",
    position: "absolute",
    top: 0,
    left: 0,
  },
  progressBarFill: {
    height: "100%",
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    justifyContent: "space-between",
  },
  coverPlaceholder: {
    width: 42,
    height: 42,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  textSection: {
    flex: 1,
    marginHorizontal: 12,
    justifyContent: "center",
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
  },
  artist: {
    fontSize: 12,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  actionButton: {
    padding: 2,
  },
});
