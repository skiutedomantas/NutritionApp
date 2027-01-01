import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { useProductSearch } from "@/hooks/useProductSearch";
import { useNutrition } from "@/context/NutritionContext";

export default function AddMeal() {
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const [selectedProducts, setSelectedProducts] = useState<
    Record<number, string>
  >({});

  const { addMeal: saveMeal } = useNutrition();

  const { localProducts, loading, error } =
    useProductSearch(search);

  function toggleProduct(productId: number) {
    setSelectedProducts((previous) => {
      const updated = { ...previous };

      if (updated[productId] !== undefined) {
        delete updated[productId];
      } else {
        updated[productId] = "100";
      }

      return updated;
    });
  }

  function updateQuantity(productId: number, quantity: string) {
    setSelectedProducts((previous) => ({
      ...previous,
      [productId]: quantity,
    }));
  }

  async function handleSaveMeal() {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter a meal name.");
      return;
    }

    const products = Object.entries(selectedProducts).map(
      ([productId, quantity]) => ({
        product_id: Number(productId),
        quantity_grams: Number(quantity),
      })
    );

    if (products.length === 0) {
      Alert.alert("Error", "Please select at least one product.");
      return;
    }

    const invalidQuantity = products.some(
      (product) =>
        !Number.isFinite(product.quantity_grams) ||
        product.quantity_grams <= 0
    );

    if (invalidQuantity) {
      Alert.alert("Error", "All quantities must be greater than zero.");
      return;
    }

    try {
      setSaving(true);

      await saveMeal({
        name: name.trim(),
        products,
      });

      Alert.alert("Success", "Meal saved successfully!");

      setName("");
      setSearch("");
      setSelectedProducts({});

      router.back();
    } catch (error) {
      console.error("Could not save meal:", error);
      Alert.alert("Error", "Could not save meal.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-canvas">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-8 pt-3"
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          onPress={() => router.back()}
          className="mb-4 self-start rounded-lg bg-gray-200 px-3 py-2"
        >
          <Text className="font-semibold text-ink">Back</Text>
        </Pressable>

        <Text className="mb-4 text-2xl font-bold">
          Create a meal
        </Text>

      <Text className="mb-2 font-semibold">Meal name</Text>

      <TextInput
        placeholder="Enter meal name"
        value={name}
        onChangeText={setName}
        className="mb-5 rounded-lg border border-gray-300 p-3"
      />

      <Text className="mb-2 font-semibold">
        Search products
      </Text>

      <TextInput
        placeholder="Search for a product..."
        value={search}
        onChangeText={setSearch}
        className="mb-4 rounded-lg border border-gray-300 p-3"
      />

      {loading && <Text>Searching...</Text>}
      {error && <Text>{error}</Text>}

      {search.trim().length > 0 &&
        localProducts.map((product) => {
          const isSelected =
            selectedProducts[product.id] !== undefined;

          return (
            <View
              key={product.id}
              className="mb-3 rounded-lg border border-gray-300 p-3"
            >
              <View className="flex-row items-center justify-between">
                <Text className="font-semibold">
                  {product.name}
                </Text>

                <Pressable
                  onPress={() => toggleProduct(product.id)}
                  className="rounded-lg bg-blue-600 px-3 py-2"
                >
                  <Text className="text-white">
                    {isSelected ? "Remove" : "Add"}
                  </Text>
                </Pressable>
              </View>

              {isSelected && (
                <View className="mt-3">
                  <Text className="mb-1">
                    Quantity (grams)
                  </Text>

                  <TextInput
                    value={selectedProducts[product.id]}
                    onChangeText={(value) =>
                      updateQuantity(product.id, value)
                    }
                    keyboardType="decimal-pad"
                    className="rounded-lg border border-gray-300 p-2"
                  />
                </View>
              )}
            </View>
          );
        })}

      <Text className="mb-3 mt-5 text-lg font-bold">
        Selected products ({Object.keys(selectedProducts).length})
      </Text>

      {Object.entries(selectedProducts).map(
        ([productId, quantity]) => {
          const product = localProducts.find(
            (item) => item.id === Number(productId)
          );

          return (
            <Text key={productId} className="mb-2">
              {product?.name ?? `Product ${productId}`} — {quantity}g
            </Text>
          );
        }
      )}

        <Pressable
          onPress={handleSaveMeal}
          disabled={saving}
          className="mb-10 mt-6 rounded-lg bg-green-600 p-4"
        >
          <Text className="text-center font-bold text-white">
            {saving ? "Saving..." : "Save Meal"}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
