import type { PropsWithChildren } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView, Text, View } from "react-native";

export function AppScreen({ children }: PropsWithChildren) {
  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-canvas">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-[22px] pb-[30px] pt-[14px]"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Card({
  children,
  className = "",
}: PropsWithChildren<{ className?: string }>) {
  return (
    <View className={`rounded-[20px] border border-line bg-surface ${className}`}>
      {children}
    </View>
  );
}

export function Eyebrow({ children }: PropsWithChildren) {
  return (
    <Text className="text-[11px] font-bold uppercase tracking-[1.2px] text-black">
      {children}
    </Text>
  );
}

export function ProgressMeter({
  label,
  amount,
  target,
  fillWidth,
  fillColor,
}: {
  label: string;
  amount: string;
  target: string;
  fillWidth: number;
  fillColor: string;
}) {
  return (
    <View className="gap-[9px]">
      <View className="flex-row items-center justify-between">
        <Text className="text-[13px] font-semibold text-black">{label}</Text>
        <Text className="text-[12px] font-bold text-black">
          {parseFloat(amount).toFixed(1)}
          <Text className="font-normal text-black"> / {target}</Text>
        </Text>
      </View>
      <View className="h-[7px] overflow-hidden rounded-full bg-gray-200">
        <View style={{width: `${fillWidth}%`}} className={`h-full rounded-full ${fillColor}`} />
      </View>
    </View>
  );
}
