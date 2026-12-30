import { useState } from "react";
import { useNutrition } from "../context/NutritionContext";
import * as api from "../services/api";

export type MealCategoryType =
  | "breakfast"
  | "lunch"
  | "dinner"
  | "snack";

export function useMealLog(category: MealCategoryType) {
  const {
    meals,
    products,
    getLoggedFood,
  } = useNutrition();

  const [saving, setSaving] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  async function logMeal(mealId: number) {
    if (saving) return;

    try {
      setSaving(true);

      await api.addLoggedFood({
        meal_id: mealId,
        product_id: null,
        quantity_grams: null,
        meal_type: category,
      });

      await getLoggedFood(today);
    } catch (error) {
      console.error("Could not log meal:", error);
    } finally {
      setSaving(false);
    }
  }

  async function logProduct(
    productId: number,
    quantity: string
  ) {
    const grams = Number(quantity);

    if (!Number.isFinite(grams) || grams <= 0 || saving) {
      return;
    }

    try {
      setSaving(true);

      await api.addLoggedFood({
        meal_id: null,
        product_id: productId,
        quantity_grams: grams,
        meal_type: category,
      });

      await getLoggedFood(today);
    } catch (error) {
      console.error("Could not log product:", error);
    } finally {
      setSaving(false);
    }
  }

  async function removeFood(logId: number) {
    if (saving) return;

    try {
      setSaving(true);

      await api.removeLoggedFood(logId);
      await getLoggedFood(today);
    } catch (error) {
      console.error("Could not remove food:", error);
    } finally {
      setSaving(false);
    }
  }

  function getFoodName(food: {
    meal_id: number | null;
    product_id: number | null;
  }) {
    if (food.meal_id !== null) {
      return (
        meals.find((meal) => meal.id === food.meal_id)?.name ??
        "Meal"
      );
    }

    if (food.product_id !== null) {
      return (
        products.find((product) => product.id === food.product_id)?.name ??
        "Product"
      );
    }

    return "Food";
  }

  return {
    logMeal,
    logProduct,
    removeFood,
    getFoodName,
    saving,
  };
}