import "../../global.css";
import { Stack } from "expo-router";
import { NutritionProvider } from "../context/NutritionContext";

export default function RootLayout() {
  return (
  <NutritionProvider>
    <Stack screenOptions={{ headerShown: false }} />;
  </NutritionProvider>
  )
}
