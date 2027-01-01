export type OpenFoodFactsProduct = {
  externalId: string;
  name: string;
  brand: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  imageUrl: string | null;
  quantity: string | null;
};

type OFFProduct = {
  code?: string;
  product_name?: string;
  brands?: string;
  quantity?: string;
  image_front_small_url?: string;
  nutriments?: {
    "energy-kcal_100g"?: number;
    "energy-kcal"?: number;
    proteins_100g?: number;
    carbohydrates_100g?: number;
    fat_100g?: number;
  };
};

type OFFSearchResponse = {
  count: number;
  products: OFFProduct[];
};

const BASE_URL = "https://world.openfoodfacts.org";
const FALLBACK_BASE_URL = "https://world.openfoodfacts.net";
const USER_AGENT =
  "NutritionApp/1.0 skiutedomantas/NutritionApp";

async function fetchOpenFoodFactsSearch(
  baseUrl: string,
  params: URLSearchParams
) {
  return fetch(`${baseUrl}/cgi/search.pl?${params.toString()}`, {
    headers: {
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    },
  });
}

export async function searchOpenFoodFactsProducts(
  searchTerm: string,
  pageSize: number = 20
): Promise<OpenFoodFactsProduct[]> {
  const query = searchTerm.trim();

  if (!query) return [];

  const params = new URLSearchParams({
    search_terms: query,
    search_simple: "1",
    action: "process",
    json: "1",
    page_size: String(pageSize),
    fields: [
      "code",
      "product_name",
      "brands",
      "quantity",
      "image_front_small_url",
      "nutriments",
    ].join(","),
  });

  let response = await fetchOpenFoodFactsSearch(BASE_URL, params);

  if (response.status === 503) {
    response = await fetchOpenFoodFactsSearch(FALLBACK_BASE_URL, params);
  }

  if (!response.ok) {
    throw new Error(
      `Open Food Facts request failed: ${response.status}`
    );
  }

  const data: OFFSearchResponse = await response.json();

  return data.products
    .filter((product) => {
      return Boolean(product.code && product.product_name?.trim());
    })
    .map((product) => {
      const nutriments = product.nutriments ?? {};

      return {
        externalId: product.code!,
        name: product.product_name!.trim(),
        brand: product.brands ?? "",
        calories:
          nutriments["energy-kcal_100g"] ??
          nutriments["energy-kcal"] ??
          null,
        protein: nutriments.proteins_100g ?? null,
        carbs: nutriments.carbohydrates_100g ?? null,
        fat: nutriments.fat_100g ?? null,
        imageUrl: product.image_front_small_url ?? null,
        quantity: product.quantity ?? null,
      };
    });
}