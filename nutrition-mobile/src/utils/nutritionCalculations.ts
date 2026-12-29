type MealProduct = {
  quantity_grams: number;
  calories: number,
  protein: number;
  carbs: number;
  fat: number;
};

type Meal = {
  id: number;
};

type NutritionData = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export function calculateDailyNutrition(
  meals: Meal[],
  mealProducts: Record<number, MealProduct[]>
): NutritionData {
  return meals.reduce(
    (totals, meal) => {
      const products = mealProducts[meal.id] || [];

      products.forEach((item) => {
        const serving = item.quantity_grams / 100;

        totals.calories += serving * item.calories;
        totals.protein += serving * item.protein;
        totals.carbs += serving * item.carbs;
        totals.fat += serving * item.fat;
      });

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