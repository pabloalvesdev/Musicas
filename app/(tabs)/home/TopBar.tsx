import { useMainContext } from "@/context/MainContext";
import { useTheme } from "@/hooks";
import { IMusic, ITheme } from "@/interfaces";
import { usePlayerStore } from "@/stores/playerStore";
import Utils from "@/utils";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Dispatch, SetStateAction } from "react";
import * as native from "react-native";

interface Props {
  setFilteredMusics: Dispatch<SetStateAction<IMusic[]>>;
}

const TopBar = ({ setFilteredMusics }: Props) => {
  const { play, setQueue } = usePlayerStore();
  const { allMusics } = useMainContext();
  const { customTheme } = useTheme();
  const styles = getStyles(customTheme);
  const filterItems = (e: string) => {
    if (e != "")
      setFilteredMusics(
        allMusics.filter((x) =>
          x.title.toLowerCase().includes(e.toLowerCase()),
        ),
      );
    else setFilteredMusics(allMusics);
  };
  const shufflePlay = () => {
    var data = [...allMusics];
    var shuffledMusics = Utils.sortMusicList(data, "shuffle");
    setQueue(shuffledMusics);
    play(shuffledMusics[0]);
  };
  return (
    <native.View style={styles.container}>
      <native.View style={styles.searchContainer}>
        <MaterialIcons
          size={25}
          color={customTheme.colors.textSecondary}
          name="search"
        />
        <native.TextInput
          style={styles.searchInput}
          onChangeText={filterItems}
        />
      </native.View>
      <native.TouchableOpacity
        style={styles.shuffleButtonContainer}
        onPress={shufflePlay}
      >
        <Ionicons
          name="shuffle"
          size={customTheme.iconSizes.md}
          color={customTheme.colors.textSecondary}
        />
      </native.TouchableOpacity>
    </native.View>
  );
};

const getStyles = (baseTheme: ITheme) => {
  return native.StyleSheet.create({
    container: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: baseTheme.spacing.xl,
    },
    searchContainer: {
      flex: 1,
      flexDirection: "row",
      borderRadius: baseTheme.radius.lg,
      backgroundColor: baseTheme.colors.bgLight,
      paddingInline: baseTheme.spacing.md,
      alignItems: "center",
    },
    searchInput: {
      flex: 1,
      backgroundColor: baseTheme.colors.bgLight,
      color: baseTheme.colors.textPrimary,
    },
    shuffleButtonContainer: {
      marginLeft: baseTheme.spacing.md,
      borderRadius: baseTheme.radius.lg,
      padding: baseTheme.spacing.md,
      backgroundColor: baseTheme.colors.bgLight,
    },
  });
};

export default TopBar;
