import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { useMealLog } from "../hooks/useMealLog";
import { getFoodCalories } from "../utils/nutritionCalculations";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { useNutrition } from "../context/NutritionContext";
import {Card} from "@/components/ui";
import { AppScreen } from "@/components/ui";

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
    getLoggedFood,
    mealProducts,
  } = useNutrition();

  const [selectedType, setSelectedType] = useState<SearchType>("meal");
  const [search, setSearch] = useState("");
  const [quantity, setQuantity] = useState("100");
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null
  );
  const today = new Date().toISOString().split("T")[0];

  const categoryFood = loggedFood.filter(
    (food) => food.meal_type === category
  );

  const filteredMeals = useMemo(() => {
    return meals.filter((meal) =>
      meal.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [meals, search]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) =>
      product.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  const {
  logMeal,
  logProduct,
  removeFood,
  getFoodName,
  saving,
} = useMealLog(category);


  return (
    <AppScreen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <View className="mb-6 flex-row items-center gap-3">
          <Pressable onPress={() => router.push("/(tabs)")}>
            <Text className="text-2xl text-ink">‹</Text>
          </Pressable>

          <Text className="text-2xl font-bold capitalize text-ink">
            {category}
          </Text>
        </View>

        <View className="mb-4 flex-row rounded-xl bg-track p-1">
          <Pressable
            onPress={() => {
              setSelectedType("meal");
              setSearch("");
              setSelectedProductId(null);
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

        <TextInput
          value={search}
          onChangeText={(value) => {
            setSearch(value);
            setSelectedProductId(null);
          }}
          placeholder={`Search ${selectedType === "meal" ? "meals" : "products"}...`}
          placeholderTextColor="#999"
          className="mb-4 rounded-xl bg-white px-4 py-3 text-ink"
        />

        {search.trim().length > 0 && (
          <Card>
            <Text className="mb-3 text-lg font-bold text-ink">
              Search results
            </Text>

            {selectedType === "meal" ? (
              filteredMeals.length > 0 ? (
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
              )
            ) : (
              filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <View
                    key={product.id}
                    className="border-b border-track py-3"
                  >
                    <Pressable
                      onPress={() =>
                        setSelectedProductId(
                          selectedProductId === product.id
                            ? null
                            : product.id
                        )
                      }
                    >
                      <Text className="font-semibold text-ink">
                        {product.name}
                      </Text>
                      <Text className="text-sm text-muted">
                        {product.calories} kcal per 100g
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
                          placeholder="Enter grams"
                          className="mb-3 rounded-lg bg-track px-3 py-2 text-ink"
                        />

                        <Pressable
                          disabled={saving}
                          onPress={() => logProduct(product.id, quantity)}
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
                <Text className="py-2 text-muted">
                  No products found.
                </Text>
              )
            )}
          </Card>
        )}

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