import { useMainContext } from "@/context/MainContext";
import { usePlayerSync } from "@/hooks/usePlayerSync";

export default function PlayerSync() {
  const { autoPlay } = useMainContext();
  usePlayerSync(Boolean(autoPlay));
  return null;
}
