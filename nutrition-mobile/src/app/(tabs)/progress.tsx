import { Text, View } from "react-native";
import { AppScreen, Card, Eyebrow } from "@/components/ui";

const calorieBars = [
  { day: "M", heightClass: "h-[55px]" },
  { day: "T", heightClass: "h-[74px]" },
  { day: "W", heightClass: "h-[63px]" },
  { day: "T", heightClass: "h-[88px]" },
  { day: "F", heightClass: "h-[47px]" },
  { day: "S", heightClass: "h-[96px]" },
  { day: "S", heightClass: "h-[68px]", today: true },
];

const weightBars = [
  { week: "W1", heightClass: "h-[92px]", dotClass: "bottom-[88px]" },
  { week: "W2", heightClass: "h-[83px]", dotClass: "bottom-[79px]" },
  { week: "W3", heightClass: "h-[76px]", dotClass: "bottom-[72px]" },
  { week: "W4", heightClass: "h-[69px]", dotClass: "bottom-[65px]" },
  { week: "W5", heightClass: "h-[59px]", dotClass: "bottom-[55px]" },
  { week: "W6", heightClass: "h-[48px]", dotClass: "bottom-[44px]" },
];

export default function ProgressScreen() {
  return (
    <AppScreen>
      <Eyebrow>YOUR JOURNEY</Eyebrow>
      <Text className="mt-2 text-[28px] font-bold tracking-[-0.6px] text-black">
        Progress
      </Text>
      <Text className="mt-1 text-[13px] text-black">Consistency over perfection.</Text>

      <View className="mb-[15px] mt-[19px] flex-row items-center self-start gap-[3px] rounded-[13px] bg-gray-200 p-1">
        <Text className="px-3 py-2 text-[11px] font-semibold text-black">Week</Text>
        <Text className="overflow-hidden rounded-[10px] bg-surface px-[13px] py-2 text-[11px] font-bold text-black">
          Month
        </Text>
        <Text className="px-3 py-2 text-[11px] font-semibold text-black">3 months</Text>
      </View>

      <Card className="p-4">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-[14px] font-bold text-black">Calorie intake</Text>
            <Text className="mt-1 text-[10px] text-black">Your daily average this week</Text>
          </View>
          <View className="items-end">
            <Text className="text-[17px] font-bold text-black">1,940</Text>
            <Text className="mt-[2px] text-[9px] text-black">kcal / day</Text>
          </View>
        </View>
        <View className="relative mt-[15px] h-[126px] flex-row items-end justify-around border-b border-line pt-4">
          <View className="absolute left-0 right-0 top-[26px] border-t border-dashed border-[#C7D2C8]" />
          {calorieBars.map((bar, index) => (
            <View
              key={`${bar.day}-${index}`}
              className="h-full flex-1 items-center justify-end gap-[7px]"
            >
              <View
                className={`w-[17px] rounded-t-md ${
                  bar.today ? "bg-gray-500" : "bg-black"
                } ${bar.heightClass}`}
              />
              <Text
                className={`text-[9px] font-medium ${
                  bar.today ? "font-bold text-black" : "text-black"
                }`}
              >
                {bar.day}
              </Text>
            </View>
          ))}
        </View>
        <View className="mt-[13px] flex-row items-center">
          <View className="mr-[5px] h-[7px] w-[7px] rounded-full bg-black" />
          <Text className="text-[9px] text-black">Calories</Text>
          <View className="ml-[13px] mr-[5px] w-4 border-t border-dashed border-[#A8B6AA]" />
          <Text className="text-[9px] text-black">Daily goal</Text>
          <Text className="flex-1 text-right text-[9px] text-black">2,200 kcal</Text>
        </View>
      </Card>

      <Card className="mt-[13px] p-4">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-[14px] font-bold text-black">Weight trend</Text>
            <Text className="mt-1 text-[10px] text-black">Steady progress, week by week</Text>
          </View>
          <View className="items-end rounded-[11px] bg-green-light px-[9px] py-[6px]">
            <Text className="text-[11px] font-bold text-black">−1.8 lb</Text>
            <Text className="mt-[2px] text-[8px] text-black">this month</Text>
          </View>
        </View>
        <View className="mt-4 flex-row items-baseline">
          <Text className="text-[27px] font-bold tracking-[-0.7px] text-black">164.2</Text>
          <Text className="ml-1 text-[12px] text-black">lb</Text>
          <Text className="ml-[9px] text-[9px] text-black">Started at 166.0 lb</Text>
        </View>
        <View className="mt-[7px] h-[112px] flex-row items-end justify-around border-b border-line">
          {weightBars.map((bar) => (
            <View key={bar.week} className="flex-1 items-center gap-[7px]">
              <View className="relative h-[92px] w-5 items-center justify-end">
                <View className={`w-1 rounded-full bg-black ${bar.heightClass}`} />
                <View className={`absolute h-2 w-2 rounded-full bg-black ${bar.dotClass}`} />
              </View>
              <Text className="text-[9px] font-medium text-black">{bar.week}</Text>
            </View>
          ))}
        </View>
      </Card>
    </AppScreen>
  );
}
