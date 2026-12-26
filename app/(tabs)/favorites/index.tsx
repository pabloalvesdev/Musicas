import { Text, Wrapper } from "@/components";
import List from "@/components/List";
import MusicItem from "@/components/MusicItem";
import Section from "@/components/Section";
import { useMainContext } from "@/context/MainContext";
import { useTheme } from "@/hooks";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { TouchableOpacity, useWindowDimensions } from "react-native";
import CreatePlaylistModal from "./Modals/CreatePlaylistModal";

function Favorites() {
  const { height } = useWindowDimensions();
  const cardHeight = height * 0.2;
  const { customTheme } = useTheme();
  const { allMusics, refreshAllMusics, refreshPlaylists, playlists } =
    useMainContext();
  const options = useMemo(() => {
    return ["a", "b", "c"].map((a) => ({ label: a, value: a }));
  }, []);
  const [item, setItem] = useState("");
  const [showModal, setShowModal] = useState(false);

  const checkedAsFavorite = useMemo(
    () => allMusics.filter((m) => m.isFavorite === 1),
    [allMusics],
  );

  const mostPlayed = useMemo(() => allMusics.slice(10, 16), [allMusics]);

  const openModal = () => setShowModal(true);

  useEffect(() => {
    refreshAllMusics();
    refreshPlaylists();
  }, [refreshAllMusics, refreshPlaylists]);

  return (
    <>
      <CreatePlaylistModal visible={showModal} setVisible={setShowModal} />
      <Wrapper>
        {/* <Section
          header={{
            title: "Mais Tocadas",
            inside: true,
          }}
          isContained
        >
          <List
            data={mostPlayed}
            listItem={(li) => <MusicItem item={li.item} />}
          />
        </Section> */}

        <Section
          height={cardHeight}
          header={{
            title: "Marcados Como Gostei",
            inside: true,
          }}
          isContained
        >
          <List
            data={checkedAsFavorite}
            listItem={(li) => <MusicItem item={li.item} />}
          />
        </Section>

        <Section
          header={{
            inside: false,
            title: "Playlists",
            right: (
              <TouchableOpacity onPress={openModal}>
                <Ionicons
                  name="add"
                  color={customTheme.colors.textPrimary}
                  size={customTheme.iconSizes.md}
                />
              </TouchableOpacity>
            ),
          }}
        >
          <List
            noData={{ text: "Nenhuma playlist ainda" }}
            data={playlists}
            listItem={(li) => (
              <TouchableOpacity
                key={li.item.id}
                onPress={() =>
                  router.navigate({
                    pathname: "/(tabs)/favorites/playlist",
                    params: { id: li.item.id },
                  })
                }
              >
                <Text size="md">{li.item.name}</Text>
              </TouchableOpacity>
            )}
          />
        </Section>
      </Wrapper>
    </>
  );
}

export default Favorites;
