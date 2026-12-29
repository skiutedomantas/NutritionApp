import { Tabs } from "expo-router";
import { Text, View } from "react-native";

const icons: Record<string, string> = {
  index: "⌂",
  log: "+",
  progress: "↗",
  profile: "○",
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#315B49",
        tabBarInactiveTintColor: "#98A39B",
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600", marginTop: 2 },
        tabBarStyle: {
          backgroundColor: "#FFFEFB",
          borderTopColor: "#E9EAE3",
          paddingTop: 7,
          paddingBottom: 5,
        },
        tabBarIcon: ({ focused }) => (
          <View
            className={`h-[25px] w-[30px] items-center justify-center rounded-[10px] ${
              focused ? "bg-green-light" : "bg-transparent"
            }`}
          >
            <Text
              className={`text-[20px] font-semibold leading-[23px] ${
                focused ? "text-black" : "text-faded"
              }`}
            >
              {icons[route.name]}
            </Text>
          </View>
        ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="progress" options={{ title: "Progress" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
