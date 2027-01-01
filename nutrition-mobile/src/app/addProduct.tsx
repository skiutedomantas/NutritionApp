import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { addProduct } from "@/services/api";

export default function AddProduct() {
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");

  async function handleSubmit() {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter a product name.");
      return;
    }

    try {
      await addProduct({
        name: name.trim(),
        calories: Number(calories),
        protein: Number(protein),
        carbs: Number(carbs),
        fat: Number(fat),
      });

      Alert.alert("Success", "Product added!");

      setName("");
      setCalories("");
      setProtein("");
      setCarbs("");
      setFat("");
    } catch (error) {
      Alert.alert("Error", "Could not add product.");
      console.error(error);
    }
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-canvas">
      <View className="flex-1 gap-4 px-5 pb-5 pt-3">
        <Pressable
          onPress={() => router.back()}
          className="self-start rounded-lg bg-gray-200 px-3 py-2"
        >
          <Text className="font-semibold text-ink">Back</Text>
        </Pressable>

        <Text className="text-2xl font-bold">
          Add Product
        </Text>

      <TextInput
        placeholder="Product name"
        value={name}
        onChangeText={setName}
        className="rounded-lg border border-gray-300 p-3"
      />

      <TextInput
        placeholder="Calories"
        value={calories}
        onChangeText={setCalories}
        keyboardType="numeric"
        className="rounded-lg border border-gray-300 p-3"
      />

      <TextInput
        placeholder="Protein (g)"
        value={protein}
        onChangeText={setProtein}
        keyboardType="numeric"
        className="rounded-lg border border-gray-300 p-3"
      />

      <TextInput
        placeholder="Carbs (g)"
        value={carbs}
        onChangeText={setCarbs}
        keyboardType="numeric"
        className="rounded-lg border border-gray-300 p-3"
      />

      <TextInput
        placeholder="Fat (g)"
        value={fat}
        onChangeText={setFat}
        keyboardType="numeric"
        className="rounded-lg border border-gray-300 p-3"
      />

        <Pressable
          onPress={handleSubmit}
          className="rounded-lg bg-black p-4"
        >
          <Text className="text-center font-bold text-white">
            Add Product
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
