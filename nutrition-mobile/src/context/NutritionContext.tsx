import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

import * as api from "../services/api";

export type Product = {
  id: number;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type Meal = {
  id: number;
  name: string;
  created_at?: string;
};

export type MealProduct = {
  id: number;
  meal_id: number;
  product_id: number;
  name: string;
  quantity_grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type NewProduct = Omit<Product, "id">;

export type NewMeal = {
  name: string;
  products: {
    product_id: number;
    quantity_grams: number;
  }[];
};

export type LoggedFood = {
  log_id: number;
  log_date: string;
  meal_id: number | null;
  product_id: number | null;
  quantity_grams: number | null;
  meal_type: "breakfast" | "lunch" | "dinner" | "snack";
};

type NutritionContextType = {
  products: Product[];
  meals: Meal[];
  mealProducts: Record<number, MealProduct[]>;
  loading: boolean;
  error: string | null;
  loggedFood: LoggedFood[];

  getLoggedFood: (date: string) => Promise<void>;

  getProducts: () => Promise<void>;
  getMeals: () => Promise<void>;
  getMealProducts: (id: number) => Promise<void>;

  addProduct: (product: NewProduct) => Promise<void>;
  addMeal: (meal: NewMeal) => Promise<void>;

  removeProduct: (id: number) => Promise<void>;
  removeMeal: (id: number) => Promise<void>;
};

const NutritionContext = createContext<NutritionContextType | undefined>(
  undefined
);

export function NutritionProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [mealProducts, setMealProducts] = useState<
    Record<number, MealProduct[]>
  >({});
  const [loggedFood, setLoggedFood] = useState<LoggedFood[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const today = new Date();

  const date = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  async function getProducts() {
    try {
      const data = await api.getProducts();
      setProducts(data);
      setError(null);
    } catch (error) {
      setError("Could not load products.");
      throw error;
    }
  }

  async function getMeals() {
    try {
      const data = await api.getMeals();
      setMeals(data);
      setError(null);
    } catch (error) {
      setError("Could not load meals.");
      throw error;
    }
  }

  async function getMealProducts(id: number) {
    try {
      const data = await api.getMealProducts(id);

      setMealProducts((prev) => ({
        ...prev,
        [id]: data,
      }));

      setError(null);
    } catch (error) {
      setError("Could not load meal products.");
      throw error;
    }
  }

  async function addProduct(product: NewProduct) {
    try {
      await api.addProduct(product);
      await getProducts();
      setError(null);
    } catch (error) {
      setError("Could not add product.");
      throw error;
    }
  }

  async function addMeal(meal: NewMeal) {
    try {
      await api.addMeal(meal);
      await getMeals();
      setError(null);
    } catch (error) {
      setError("Could not add meal.");
      throw error;
    }
  }

  async function removeProduct(id: number) {
    try {
      await api.removeProduct(id);

      setProducts((prev) =>
        prev.filter((product) => product.id !== id)
      );

      setMealProducts((prev) => {
        const updated = { ...prev };

        for (const mealId in updated) {
          updated[Number(mealId)] = updated[Number(mealId)].filter(
            (product) => product.product_id !== id
          );
        }

        return updated;
      });

      setError(null);
    } catch (error) {
      setError("Could not delete product.");
      throw error;
    }
  }

  async function removeMeal(id: number) {
    try {
      await api.removeMeal(id);

      setMeals((prev) =>
        prev.filter((meal) => meal.id !== id)
      );

      setMealProducts((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });

      setError(null);
    } catch (error) {
      setError("Could not delete meal.");
      throw error;
    }
  }

  async function getLoggedFood(date: string){
     try {
      const data = await api.getLoggedFood(date);
      setLoggedFood(data);
      setError(null);
    } catch (error) {
      setError("Could not load logged food.");
      throw error;
    }
  }

  useEffect(() => {
    async function loadData() {
      try {
        await Promise.all([getProducts(), getMeals(), getLoggedFood(date)]);
      } catch {
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  return (
    <NutritionContext.Provider
      value={{
        products,
        meals,
        mealProducts,
        loading,
        error,
        loggedFood,
        getProducts,
        getMeals,
        getMealProducts,
        addProduct,
        addMeal,
        removeProduct,
        removeMeal,
        getLoggedFood
      }}
    >
      {children}
    </NutritionContext.Provider>
  );
}

export function useNutrition() {
  const context = useContext(NutritionContext);

  if (!context) {
    throw new Error(
      "useNutrition must be used inside NutritionProvider"
    );
  }

  return context;
}