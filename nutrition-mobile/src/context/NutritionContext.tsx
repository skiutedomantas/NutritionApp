import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

import * as api from "../services/api";

type Product = {
  id: number;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

type Meal = {
  id: number;
  name: string;
  created_at?: string;
};

type MealProduct = {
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

type NewProduct = Omit<Product, "id">;

type NewMeal = {
  name: string;
  products: {
    product_id: number;
    quantity_grams: number;
  }[];
};

type NutritionContextType = {
  products: Product[];
  meals: Meal[];
  mealProducts: Record<number, MealProduct[]>;
  loading: boolean;
  error: string | null;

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

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    async function loadData() {
      try {
        await Promise.all([getProducts(), getMeals()]);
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
        getProducts,
        getMeals,
        getMealProducts,
        addProduct,
        addMeal,
        removeProduct,
        removeMeal,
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