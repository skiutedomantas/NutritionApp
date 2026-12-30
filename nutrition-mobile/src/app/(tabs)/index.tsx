import { router } from "expo-router";
import type { Meal, Product, MealProduct, LoggedFood} from '@/context/NutritionContext'
import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import { AppScreen, Card, Eyebrow, ProgressMeter } from "@/components/ui";
import { calculateDailyNutrition, calculateMealNutrition, targetNutrition, calculateProgress } from "../../utils/nutritionCalculations";
import { useNutrition } from "@/context/NutritionContext";

export default function HomeScreen() {

  const {meals, mealProducts, products, loggedFood, getMealProducts} = useNutrition();
  const totalNutrition = calculateDailyNutrition(meals, products, mealProducts, loggedFood);
  const nutritionProgress = calculateProgress(totalNutrition, targetNutrition);

  useEffect(() => {
  meals.forEach((meal) => {
    if (!mealProducts[meal.id]) {
      getMealProducts(meal.id).catch(console.error);
    }
  });
}, [meals, mealProducts]);

  return (
    <AppScreen>
      <View className="min-h-[176px] flex-row items-center justify-between overflow-hidden rounded-[24px] bg-gray-200 p-[22px]">
        <View className="flex-1">
          <Eyebrow>CALORIES LEFT</Eyebrow>
          <Text className="mt-2 text-[43px] font-bold leading-[49px] tracking-[-1.5px] text-surface">
            {Math.round(totalNutrition.calories)}
          </Text>
          <Text className="text-[12px] text-black">kcal to reach your goal</Text>
          <View className="mt-[18px] flex-row items-center">
            <Text className="text-[12px] font-bold text-surface">{Math.round(totalNutrition.calories)}</Text>
            <Text className="text-[11px] text-black"> eaten</Text>
            <Text className="text-[12px] text-black">  ·  </Text>
            <Text className="text-[12px] font-bold text-surface">{targetNutrition.calories}</Text>
            <Text className="text-[11px] text-black"> goal</Text>
          </View>
        </View>
        <View className="ml-2 h-[98px] w-[98px] items-center justify-center rounded-full border-[8px] border-black">
          <View className="items-center">
            <Text className="text-[20px] font-bold text-surface">{Math.round(nutritionProgress.calories)}%</Text>
            <Text className="mt-px text-[10px] text-black">of goal</Text>
          </View>
        </View>
      </View>

      <View className="mb-3 mt-[25px] flex-row items-center justify-between">
        <Text className="text-[17px] font-bold text-black">Daily balance</Text>
        <Text className="text-[12px] font-bold text-black">Macros</Text>
      </View>
      <Card className="gap-[17px] p-[18px]">
        <ProgressMeter
          label="Protein"
          amount={`${totalNutrition.protein}g`}
          target={`${targetNutrition.protein}g`}
          fillWidth={nutritionProgress.protein}
          fillColor="bg-black"
        />
        <ProgressMeter
          label="Carbs"
          amount={`${totalNutrition.carbs}g`}
          target={`${targetNutrition.carbs}g`}
          fillWidth={nutritionProgress.carbs}
          fillColor="bg-black"
        />
        <ProgressMeter
          label="Fat"
          amount={`${totalNutrition.fat}g`}
          target={`${targetNutrition.fat}g`}
          fillWidth={nutritionProgress.fat}
          fillColor="bg-black"
        />
      </Card>

      <View className="mb-3 mt-[25px] flex-row items-center justify-between">
        <Text className="text-[17px] font-bold text-black">Meals today</Text>
        <View>

        </View>
      </View>
      <Card className="px-[18px] py-1">
        <MealCategory  category='breakfast' meals={meals} products={products} loggedFood={loggedFood} mealProducts={mealProducts}/>
        <MealCategory  category='lunch' meals={meals} products={products} loggedFood={loggedFood} mealProducts={mealProducts}/>
      </Card>
    </AppScreen>
  );
}

type MealCategoryProps = {
  category: "breakfast" | "lunch" | "dinner" | "snack";
  meals: Meal[];
  products: Product[];
  mealProducts: Record<number, MealProduct[]>;
  loggedFood: LoggedFood[];
};

function MealCategory({
  meals,
  products,
  category,
  mealProducts,
  loggedFood,
}: MealCategoryProps) {
  const categoryFood = loggedFood.filter(
    (food) => food.meal_type === category
  );

  return (
    <View>
      <View className="flex flex-row items-center gap-2">
        <Text className="capitalize text-xl font-bold">
          {category}
        </Text>

        <Pressable
          onPress={() =>
            router.push({
              pathname: "/mealLog",
              params: { category },
            })
          }
        >
          <Text>+</Text>
        </Pressable>
      </View>

      {categoryFood.map((food) => {
        if (food.meal_id !== null) {
          const meal = meals.find(
            (meal) => meal.id === food.meal_id
          );

          if (!meal) return null;

          const mealNutrition = calculateMealNutrition(
            meal.id,
            mealProducts
          );

          return (
            <MealSummary
              key={food.log_id}
              title={meal.name}
              calories={mealNutrition.calories}
            />
          );
        }

        if (food.product_id !== null) {
          const product = products.find(
            (product) => product.id === food.product_id
          );

          if (!product) return null;

          const serving = (food.quantity_grams ?? 0) / 100;

          const calories = product.calories * serving;

          return (
            <MealSummary
              key={food.log_id}
              title={product.name}
              calories={calories}
            />
          );
        }

        return null;
      })}
    </View>
  );
}

function MealSummary({
  title,
  calories,
}: {
  title: string;
  calories: number;
}) {
  return (
    <View className=" p-4 flex-row items-center">
      <View className="ml-[11px] flex-1">
        <Text className="text-[13px] font-medium text-black">{title}</Text>
      </View>
      <Text className="text-[11px] font-bold text-black">{calories} kcal</Text>
    </View>
  );
}
