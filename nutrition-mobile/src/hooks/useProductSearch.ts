import { useEffect, useState } from "react";

import { useNutrition } from "../context/NutritionContext";
import { searchOpenFoodFactsProducts } from "../services/openFoodFacts";

export function useProductSearch(search: string) {
  const { products } = useNutrition();

  const [externalProducts, setExternalProducts] = useState<
    Awaited<ReturnType<typeof searchOpenFoodFactsProducts>>
  >([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const localProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  useEffect(() => {
    const query = search.trim();

    if (query.length < 2) {
      setExternalProducts([]);
      setLoading(false);
      setError(null);
      return;
    }

    let isActive = true;

    const timeout = setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);

        const results = await searchOpenFoodFactsProducts(query);

        if (isActive) {
          setExternalProducts(results);
        }
      } catch (err) {
        if (isActive) {
          setError("Could not search Open Food Facts.");
          setExternalProducts([]);
          console.error(err);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }, 500);

    return () => {
      isActive = false;
      clearTimeout(timeout);
    };
  }, [search]);

  return {
    localProducts,
    externalProducts,
    loading,
    error,
  };
}