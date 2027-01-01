import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { AppScreen, Card, Eyebrow } from "@/components/ui";
import * as api from "@/services/api";

type CalorieProgress = {
  date: string;
  calories: number;
};

type WeightEntry = {
  id: number;
  weight: number;
  logged_date: string;
};

function formatDate(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function dateLabel(date: string) {
  return new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(
    new Date(`${date}T12:00:00`)
  );
}

export default function ProgressScreen() {
  const [calorieProgress, setCalorieProgress] = useState<CalorieProgress[]>([]);
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [logWeightVisible, setLogWeightVisible] = useState(false);
  const [weightInput, setWeightInput] = useState("");
  const [dateInput, setDateInput] = useState(formatDate(new Date()));
  const [savingWeight, setSavingWeight] = useState(false);

  const today = formatDate(new Date());
  const weekStart = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - 6);
    return formatDate(date);
  }, []);

  async function loadProgress() {
    try {
      setLoading(true);
      const [calories, weightEntries] = await Promise.all([
        api.getCalorieProgress(weekStart, today),
        api.getWeightEntries(),
      ]);

      setCalorieProgress(calories);
      setWeights(
        weightEntries.map((entry: WeightEntry) => ({
          ...entry,
          weight: Number(entry.weight),
        }))
      );
    } catch (error) {
      console.error("Could not load progress:", error);
      Alert.alert("Unable to load progress", "Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function loadInitialProgress() {
      try {
        const [calories, weightEntries] = await Promise.all([
          api.getCalorieProgress(weekStart, today),
          api.getWeightEntries(),
        ]);

        setCalorieProgress(calories);
        setWeights(
          weightEntries.map((entry: WeightEntry) => ({
            ...entry,
            weight: Number(entry.weight),
          }))
        );
      } catch (error) {
        console.error("Could not load progress:", error);
        Alert.alert("Unable to load progress", "Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadInitialProgress();
  }, [today, weekStart]);

  async function saveWeight() {
    const weight = Number(weightInput);
    const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(dateInput);

    if (!Number.isFinite(weight) || weight <= 0 || !isValidDate) {
      Alert.alert("Invalid entry", "Enter a valid weight and date (YYYY-MM-DD).");
      return;
    }

    try {
      setSavingWeight(true);
      await api.addWeight(weight, dateInput);
      setWeightInput("");
      setDateInput(today);
      setLogWeightVisible(false);
      await loadProgress();
    } catch (error) {
      console.error("Could not log weight:", error);
      Alert.alert("Unable to save", "Please try again.");
    } finally {
      setSavingWeight(false);
    }
  }

  const calorieAverage =
    calorieProgress.length > 0
      ? Math.round(
          calorieProgress.reduce((total, day) => total + Number(day.calories), 0) /
            calorieProgress.length
        )
      : 0;
  const maxCalories = Math.max(
    2200,
    ...calorieProgress.map((day) => Number(day.calories))
  );
  const calorieChartData =
    calorieProgress.length > 0
      ? calorieProgress
      : Array.from({ length: 7 }, (_, index) => {
          const date = new Date();
          date.setDate(date.getDate() - (6 - index));
          return { date: formatDate(date), calories: 0 };
        });

  const recentWeights = weights.slice(-6);
  const currentWeight = recentWeights.at(-1)?.weight;
  const startingWeight = recentWeights[0]?.weight;
  const weightChange =
    currentWeight !== undefined && startingWeight !== undefined
      ? currentWeight - startingWeight
      : 0;
  const weightValues = recentWeights.map((entry) => entry.weight);
  const minWeight = weightValues.length > 0 ? Math.min(...weightValues) : 0;
  const maxWeight = weightValues.length > 0 ? Math.max(...weightValues) : 1;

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
            <Text className="text-[17px] font-bold text-black">
              {loading ? "..." : calorieAverage.toLocaleString()}
            </Text>
            <Text className="mt-[2px] text-[9px] text-black">kcal / day</Text>
          </View>
        </View>
        <View className="relative mt-[15px] h-[126px] flex-row items-end justify-around border-b border-line pt-4">
          <View className="absolute left-0 right-0 top-[26px] border-t border-dashed border-[#C7D2C8]" />
          {calorieChartData.map((day) => {
            const calories = Number(day.calories);
            const height = Math.max(5, (calories / maxCalories) * 92);

            return (
              <View
                key={day.date}
                className="h-full flex-1 items-center justify-end gap-[7px]"
              >
                <View
                  className={`w-[17px] rounded-t-md ${
                    day.date === today ? "bg-gray-500" : "bg-black"
                  }`}
                  style={{ height }}
                />
                <Text className="text-[9px] font-medium text-black">
                  {dateLabel(day.date).charAt(0)}
                </Text>
              </View>
            );
          })}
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
            <Text className="mt-1 text-[10px] text-black">Your latest logged weights</Text>
          </View>
          <View className="items-end rounded-[11px] bg-green-light px-[9px] py-[6px]">
            <Text className="text-[11px] font-bold text-black">
              {recentWeights.length > 1
                ? `${weightChange >= 0 ? "+" : "−"}${Math.abs(weightChange).toFixed(1)} lb`
                : "No change"}
            </Text>
            <Text className="mt-[2px] text-[8px] text-black">since first log</Text>
          </View>
        </View>
        <View className="mt-4 flex-row items-baseline">
          <Text className="text-[27px] font-bold tracking-[-0.7px] text-black">
            {currentWeight?.toFixed(1) ?? "—"}
          </Text>
          <Text className="ml-1 text-[12px] text-black">lb</Text>
          {startingWeight !== undefined && (
            <Text className="ml-[9px] text-[9px] text-black">
              Started at {startingWeight.toFixed(1)} lb
            </Text>
          )}
        </View>
        <View className="mt-[7px] h-[112px] flex-row items-end justify-around border-b border-line">
          {recentWeights.length > 0 ? (
            recentWeights.map((entry) => {
              const range = maxWeight - minWeight;
              const normalized =
                range === 0 ? 0.5 : (entry.weight - minWeight) / range;
              const height = 24 + normalized * 68;

              return (
                <View
                  key={entry.id}
                  className="flex-1 items-center gap-[7px]"
                >
                  <View className="relative h-[92px] w-5 items-center justify-end">
                    <View
                      className="w-1 rounded-full bg-black"
                      style={{ height }}
                    />
                    <View
                      className="absolute h-2 w-2 rounded-full bg-black"
                      style={{ bottom: height - 4 }}
                    />
                  </View>
                  <Text className="text-[9px] font-medium text-black">
                    {entry.logged_date.slice(5)}
                  </Text>
                </View>
              );
            })
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-[11px] text-faded">Log your first weight</Text>
            </View>
          )}
        </View>
        <Pressable
          className="mt-4 items-center rounded-xl bg-black py-3"
          onPress={() => setLogWeightVisible(true)}
        >
          <Text className="text-[12px] font-bold text-white">Log weight</Text>
        </Pressable>
      </Card>

      <Modal
        animationType="slide"
        transparent
        visible={logWeightVisible}
        onRequestClose={() => setLogWeightVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-[24px] bg-surface p-5">
            <Text className="text-[18px] font-bold text-black">Log weight</Text>
            <Text className="mt-1 text-[11px] text-faded">Weight in pounds</Text>
            <TextInput
              value={weightInput}
              onChangeText={setWeightInput}
              keyboardType="decimal-pad"
              placeholder="e.g. 164.2"
              className="mt-4 rounded-xl border border-line px-4 py-3 text-black"
            />
            <TextInput
              value={dateInput}
              onChangeText={setDateInput}
              placeholder="YYYY-MM-DD"
              className="mt-3 rounded-xl border border-line px-4 py-3 text-black"
            />
            <Pressable
              disabled={savingWeight}
              className="mt-4 items-center rounded-xl bg-black py-3"
              onPress={saveWeight}
            >
              <Text className="text-[12px] font-bold text-white">
                {savingWeight ? "Saving..." : "Save weight"}
              </Text>
            </Pressable>
            <Pressable
              className="mt-2 items-center py-2"
              onPress={() => setLogWeightVisible(false)}
            >
              <Text className="text-[12px] font-semibold text-black">Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </AppScreen>
  );
}
