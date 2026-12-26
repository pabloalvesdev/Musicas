import { Wrapper } from "@/components";
import List from "@/components/List";
import MusicItem from "@/components/MusicItem";
import { useMainContext } from "@/context/MainContext";
import { useTheme } from "@/hooks";
import { usePlayerStore } from "@/stores/playerStore";
import { useEffect, useMemo, useState } from "react";
import { TouchableOpacity } from "react-native";
import TopBar from "./TopBar";

function Home() {
  const { customTheme } = useTheme();
  const { allMusics, refreshAllMusics } = useMainContext();
  const [filteredMusics, setFilteredMusics] = useState(allMusics);

  // Pegamos o play e setQueue do seu store do player
  const { play, setQueue } = usePlayerStore();

  const options = useMemo(() => {
    return ["a", "b", "c"].map((a) => ({ label: a, value: a }));
  }, []);

  const [item, setItem] = useState("");

  useEffect(() => {
    refreshAllMusics();
  }, []);

  useEffect(() => {
    setFilteredMusics(allMusics);
  }, [allMusics]);

  const handleSelectSong = (selectedSong: any) => {
    if (!selectedSong) return;
    setQueue(allMusics);
    play(selectedSong);
  };

  return (
    <Wrapper>
      <TopBar setFilteredMusics={setFilteredMusics} />
      <List
        data={filteredMusics}
        listItem={(a: any) => (
          <TouchableOpacity onPress={() => handleSelectSong(a.item)}>
            <MusicItem item={a.item} />
          </TouchableOpacity>
        )}
        gap={10}
      />
    </Wrapper>
  );
}

export default Home;
