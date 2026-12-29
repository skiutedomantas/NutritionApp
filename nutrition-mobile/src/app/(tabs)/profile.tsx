import { Text, View } from "react-native";
import { AppScreen, Card, Eyebrow } from "@/components/ui";

const goals = [
  { label: "Daily calorie goal", value: "2,200 kcal", marker: "01" },
  { label: "Target weight", value: "150 lb", marker: "02" },
  { label: "Activity level", value: "Lightly active", marker: "03" },
];

export default function ProfileScreen() {
  return (
    <AppScreen>
      <Eyebrow>YOUR SPACE</Eyebrow>
      <Text className="mt-2 text-[28px] font-bold tracking-[-0.6px] text-black">
        Profile
      </Text>
      <Text className="mt-1 text-[13px] text-black">Make your plan feel like yours.</Text>

      <Card className="mt-[21px] p-[17px]">
        <View className="flex-row items-center">
          <View className="h-[55px] w-[55px] items-center justify-center rounded-full bg-black">
            <Text className="text-[23px] font-bold text-gray-200">A</Text>
          </View>
          <View className="ml-[13px] flex-1">
            <Text className="text-[15px] font-bold text-black">Alex Morgan</Text>
            <Text className="mt-1 text-[11px] text-black">alex.morgan@email.com</Text>
          </View>
          <Text className="text-[19px] tracking-[1px] text-black">···</Text>
        </View>
        <View className="mt-[14px] flex-row items-center gap-[7px] border-t border-line pt-[13px]">
          <Text className="text-[8px] text-black">●</Text>
          <Text className="text-[10px] text-black">Your wellness journey starts here</Text>
        </View>
      </Card>

      <View className="mb-[11px] mt-[25px] flex-row items-center justify-between">
        <Text className="text-[17px] font-bold text-black">Your goals</Text>
        <Text className="text-[10px] font-bold tracking-[0.8px] text-black">EDIT</Text>
      </View>
      <Card className="px-[15px] py-[3px]">
        {goals.map((goal, index) => (
          <View key={goal.label}>
            <View className="min-h-[58px] flex-row items-center">
              <View className="h-[31px] w-[31px] items-center justify-center rounded-[11px]">
                <Text className="text-[9px] font-bold text-black">{goal.marker}</Text>
              </View>
              <Text className="ml-[10px] flex-1 text-[11px] font-semibold text-black">
                {goal.label}
              </Text>
              <Text className="text-[10px] font-semibold text-black">{goal.value}</Text>
            </View>
            {index < goals.length - 1 ? (
              <View className="ml-[41px] h-px bg-gray-200" />
            ) : null}
          </View>
        ))}
      </Card>

      <View className="mb-[11px] mt-[25px]">
        <Text className="text-[17px] font-bold text-black">Preferences</Text>
      </View>
      <Card className="px-[15px] py-[3px]">
        <PreferenceRow icon="◎" title="Food preferences" detail="Balanced" />
        <View className="ml-[43px] h-px bg-line" />
        <PreferenceRow icon="◷" title="Reminders" detail="Meal check-ins" />
        <View className="ml-[43px] h-px bg-line" />
        <PreferenceRow icon="♡" title="Health & wellness" detail="Personal details" />
      </Card>
    </AppScreen>
  );
}

function PreferenceRow({
  icon,
  title,
  detail,
}: {
  icon: string;
  title: string;
  detail: string;
}) {
  return (
    <View className="min-h-[62px] flex-row items-center">
      <View className="h-[33px] w-[33px] items-center justify-center rounded-[11px]">
        <Text className="text-base text-black">{icon}</Text>
      </View>
      <View className="ml-[10px] flex-1">
        <Text className="text-[11px] font-semibold text-black">{title}</Text>
        <Text className="mt-[3px] text-[10px] text-black">{detail}</Text>
      </View>
      <Text className="text-[21px] text-black">›</Text>
    </View>
  );
}
