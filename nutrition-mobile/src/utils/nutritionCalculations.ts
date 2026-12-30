type MealProduct = {
  quantity_grams: number;
  calories: number,
  protein: number;
  carbs: number;
  fat: number;
};

type LoggedFood = {
  log_id: number;
  log_date: string;
  meal_id: number | null;
  product_id: number | null;
  quantity_grams: number | null;
  meal_type: "breakfast" | "lunch" | "dinner" | "snack";
};

type Meal = {
  id: number;
};

type Product = {
  id: number;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

type NutritionData = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export function calculateDailyNutrition(
  meals: Meal[],
  products: Product[],
  mealProducts: Record<number, MealProduct[]>,
  loggedFood: LoggedFood[]
): NutritionData {
  return loggedFood.reduce(
    (totals, food) => {
      if (food.meal_id !== null) {
        const mealItems = mealProducts[food.meal_id] || [];

        mealItems.forEach((item) => {
          const serving = item.quantity_grams / 100;

          totals.calories += serving * item.calories;
          totals.protein += serving * item.protein;
          totals.carbs += serving * item.carbs;
          totals.fat += serving * item.fat;
        });
      }

      else if (food.product_id !== null) {
        const product = products.find(
          (item) => item.id === food.product_id
        );

        if (product) {
          const serving = (food.quantity_grams ?? 0) / 100;

          totals.calories += serving * product.calories;
          totals.protein += serving * product.protein;
          totals.carbs += serving * product.carbs;
          totals.fat += serving * product.fat;
        }
      }

      return totals;
    },
    {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    }
  );
}

export function calculateMealNutrition(
  mealId: number,
  mealProducts: Record<number, MealProduct[]>
): NutritionData {
  const products = mealProducts[mealId] || [];

  return products.reduce(
    (totals, item) => {
      const serving = item.quantity_grams / 100;

      totals.calories += serving * item.calories;
      totals.protein += serving * item.protein;
      totals.carbs += serving * item.carbs;
      totals.fat += serving * item.fat;

      return totals;
    },
    {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    }
  );
}

export const targetNutrition =  {
  calories: 2000,
  protein: 160,
  carbs: 220,
  fat: 50
}

export function calculateProgress(
  totalNutrition: NutritionData,
  targetNutrition: NutritionData
){
  return{
      calories: (totalNutrition.calories / targetNutrition.calories) * 100,
      protein: (totalNutrition.protein / targetNutrition.protein) *100,
      carbs: (totalNutrition.carbs / targetNutrition.carbs) * 100,
      fat: (totalNutrition.fat / targetNutrition.fat) * 100
  }
}

export function getFoodCalories(
  food: LoggedFood,
  products: Product[],
  mealProducts: Record<number, MealProduct[]>
): number {
  if (food.meal_id !== null) {
    const items = mealProducts[food.meal_id] ?? [];

    return items.reduce((total, item) => {
      return total + (item.quantity_grams / 100) * item.calories;
    }, 0);
  }

  if (food.product_id !== null) {
    const product = products.find(
      (item) => item.id === food.product_id
    );

    if (!product) return 0;

    return (
      ((food.quantity_grams ?? 0) / 100) * product.calories
    );
  }

  return 0;
}