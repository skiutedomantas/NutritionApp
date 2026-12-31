import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { useMealLog } from "../hooks/useMealLog";
import { useProductSearch } from "../hooks/useProductSearch";
import { getFoodCalories } from "../utils/nutritionCalculations";
import { useNutrition } from "../context/NutritionContext";
import * as api from "../services/api";

import { Card, AppScreen } from "@/components/ui";

type MealCategoryType = "breakfast" | "lunch" | "dinner" | "snack";
type SearchType = "meal" | "product";

export default function MealLog() {
  const { category: categoryParam } = useLocalSearchParams<{
    category?: string;
  }>();

  const category = (
    ["breakfast", "lunch", "dinner", "snack"].includes(
      categoryParam ?? ""
    )
      ? categoryParam
      : "breakfast"
  ) as MealCategoryType;

  const {
    meals,
    products,
    loggedFood,
    mealProducts,
    getProducts,
    getLoggedFood,
  } = useNutrition();

  const [selectedType, setSelectedType] = useState<SearchType>("meal");
  const [search, setSearch] = useState("");
  const [quantity, setQuantity] = useState("100");
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null
  );
  const [selectedExternalId, setSelectedExternalId] = useState<string | null>(
    null
  );
  const [importing, setImporting] = useState(false);

  const categoryFood = loggedFood.filter(
    (food) => food.meal_type === category
  );

  const filteredMeals = useMemo(() => {
    return meals.filter((meal) =>
      meal.name.toLowerCase().includes(search.trim().toLowerCase())
    );
  }, [meals, search]);

  const {
    localProducts,
    externalProducts,
    loading,
    error,
  } = useProductSearch(
    selectedType === "product" ? search : ""
  );

  const {
    logMeal,
    logProduct,
    removeFood,
    getFoodName,
    saving,
  } = useMealLog(category);

  async function handleExternalProduct(product: typeof externalProducts[number]) {
    const grams = Number(quantity);

    if (!Number.isFinite(grams) || grams <= 0 || importing || saving) {
      return;
    }

    try {
      setImporting(true);

      await api.importOpenFoodFactsProduct({
        external_id: product.externalId,
        name: product.name,
        calories: product.calories,
        protein: product.protein,
        carbs: product.carbs,
        fat: product.fat,
        quantity_grams: grams,
        meal_type: category,
      });

      const today = new Date().toISOString().split("T")[0];
      await Promise.all([getProducts(), getLoggedFood(today)]);
    } catch (err) {
      console.error("Could not import external product:", err);
    } finally {
      setImporting(false);
    }
  }

  return (
    <AppScreen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Header */}
        <View className="mb-6 flex-row items-center gap-3">
          <Pressable onPress={() => router.replace("/(tabs)")}>
            <Text className="text-2xl text-ink">‹</Text>
          </Pressable>

          <Text className="text-2xl font-bold capitalize text-ink">
            {category}
          </Text>
        </View>

        {/* Meals / Products toggle */}
        <View className="mb-4 flex-row rounded-xl bg-track p-1">
          <Pressable
            onPress={() => {
              setSelectedType("meal");
              setSearch("");
              setSelectedProductId(null);
              setSelectedExternalId(null);
            }}
            className={`flex-1 rounded-lg p-3 ${
              selectedType === "meal" ? "bg-white" : ""
            }`}
          >
            <Text className="text-center font-semibold text-ink">
              Meals
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setSelectedType("product");
              setSearch("");
              setSelectedProductId(null);
              setSelectedExternalId(null);
            }}
            className={`flex-1 rounded-lg p-3 ${
              selectedType === "product" ? "bg-white" : ""
            }`}
          >
            <Text className="text-center font-semibold text-ink">
              Products
            </Text>
          </Pressable>
        </View>

        {/* Search */}
        <TextInput
          value={search}
          onChangeText={(value) => {
            setSearch(value);
            setSelectedProductId(null);
            setSelectedExternalId(null);
          }}
          placeholder={`Search ${selectedType === "meal" ? "meals" : "products"}...`}
          placeholderTextColor="#999"
          className="mb-4 rounded-xl bg-white px-4 py-3 text-ink"
        />

        {search.trim().length > 0 && (
          <Card>
            {selectedType === "meal" ? (
              <>
                <Text className="mb-3 text-lg font-bold text-ink">
                  Your meals
                </Text>

                {filteredMeals.length > 0 ? (
                  filteredMeals.map((meal) => (
                    <Pressable
                      key={meal.id}
                      disabled={saving}
                      onPress={() => logMeal(meal.id)}
                      className="border-b border-track py-3"
                    >
                      <Text className="font-semibold text-ink">
                        {meal.name}
                      </Text>
                      <Text className="text-sm text-muted">
                        {saving ? "Saving..." : "Tap to add"}
                      </Text>
                    </Pressable>
                  ))
                ) : (
                  <Text className="py-2 text-muted">
                    No meals found.
                  </Text>
                )}
              </>
            ) : (
              <>
                {/* LOCAL PRODUCTS */}
                <Text className="mb-3 text-lg font-bold text-ink">
                  Your products
                </Text>

                {localProducts.length > 0 ? (
                  localProducts.map((product) => (
                    <View
                      key={product.id}
                      className="border-b border-track py-3"
                    >
                      <Pressable
                        onPress={() => {
                          setSelectedProductId(
                            selectedProductId === product.id
                              ? null
                              : product.id
                          );
                          setSelectedExternalId(null);
                        }}
                      >
                        <Text className="font-semibold text-ink">
                          {product.name}
                        </Text>
                        <Text className="text-sm text-muted">
                          {product.calories} kcal / 100g
                        </Text>
                      </Pressable>

                      {selectedProductId === product.id && (
                        <View className="mt-3">
                          <Text className="mb-2 text-sm text-ink">
                            Quantity in grams
                          </Text>

                          <TextInput
                            value={quantity}
                            onChangeText={setQuantity}
                            keyboardType="decimal-pad"
                            className="mb-3 rounded-lg bg-track px-3 py-2 text-ink"
                          />

                          <Pressable
                            disabled={saving}
                            onPress={() =>
                              logProduct(product.id, quantity)
                            }
                            className="rounded-lg bg-ink p-3"
                          >
                            <Text className="text-center font-semibold text-white">
                              {saving ? "Saving..." : "Add product"}
                            </Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  ))
                ) : (
                  <Text className="mb-3 text-sm text-muted">
                    No matching products in your database.
                  </Text>
                )}

                {/* OPEN FOOD FACTS */}
                <View className="mt-5">
                  <Text className="mb-1 text-lg font-bold text-ink">
                    Open Food Facts
                  </Text>

                  <Text className="mb-3 text-xs text-muted">
                    External product database
                  </Text>

                  {loading && (
                    <Text className="py-2 text-muted">
                      Searching...
                    </Text>
                  )}

                  {error && (
                    <Text className="py-2 text-red-500">
                      {error}
                    </Text>
                  )}

                  {!loading && externalProducts.length === 0 && !error && (
                    <Text className="py-2 text-muted">
                      No external products found.
                    </Text>
                  )}

                  {externalProducts.map((product) => (
                    <View
                      key={product.externalId}
                      className="border-b border-track py-3"
                    >
                      <Pressable
                        onPress={() => {
                          setSelectedExternalId(
                            selectedExternalId === product.externalId
                              ? null
                              : product.externalId
                          );
                          setSelectedProductId(null);
                        }}
                      >
                        <Text className="font-semibold text-ink">
                          {product.name}
                        </Text>

                        {!!product.brand && (
                          <Text className="text-sm text-muted">
                            {product.brand}
                          </Text>
                        )}

                        <Text className="text-sm text-muted">
                          {product.calories !== null
                            ? `${product.calories} kcal / 100g`
                            : "Calories unavailable"}
                        </Text>
                      </Pressable>

                      {selectedExternalId === product.externalId && (
                        <View className="mt-3">
                          <Text className="mb-2 text-sm text-ink">
                            Quantity in grams
                          </Text>

                          <TextInput
                            value={quantity}
                            onChangeText={setQuantity}
                            keyboardType="decimal-pad"
                            className="mb-3 rounded-lg bg-track px-3 py-2 text-ink"
                          />

                          <Pressable
                            disabled={
                              importing ||
                              saving ||
                              product.calories === null
                            }
                            onPress={() => handleExternalProduct(product)}
                            className="rounded-lg bg-ink p-3"
                          >
                            <Text className="text-center font-semibold text-white">
                              {importing ? "Importing..." : "Add product"}
                            </Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              </>
            )}
          </Card>
        )}

        {/* Create custom food */}
        <View className="my-4 gap-3">
          <Pressable
            onPress={() => router.push("/addMeal")}
            className="rounded-xl bg-white p-4"
          >
            <Text className="font-semibold text-ink">
              + Create a new meal
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("/addProduct")}
            className="rounded-xl bg-white p-4"
          >
            <Text className="font-semibold text-ink">
              + Create a new product
            </Text>
          </Pressable>
        </View>

        {/* Logged food */}
        <Text className="mb-3 text-xl font-bold capitalize text-ink">
          Logged {category}
        </Text>

        <Card>
          {categoryFood.length === 0 ? (
            <Text className="py-3 text-center text-muted">
              Nothing logged yet.
            </Text>
          ) : (
            categoryFood.map((food) => (
              <View
                key={food.log_id}
                className="flex-row items-center justify-between border-b border-track py-3"
              >
                <View className="flex-1">
                  <Text className="font-semibold text-ink">
                    {getFoodName(food)}
                  </Text>

                  <Text className="text-sm text-muted">
                    {food.product_id !== null
                      ? `${food.quantity_grams}g · `
                      : ""}
                    {Math.round(
                      getFoodCalories(food, products, mealProducts)
                    )} kcal
                  </Text>
                </View>

                <Pressable
                  disabled={saving}
                  onPress={() => removeFood(food.log_id)}
                  className="ml-3 rounded-lg bg-track px-3 py-2"
                >
                  <Text className="font-semibold text-ink">
                    Remove
                  </Text>
                </Pressable>
              </View>
            ))
          )}
        </Card>
      </ScrollView>
    </AppScreen>
  );
}