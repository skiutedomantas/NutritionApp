const API_URL = process.env.EXPO_PUBLIC_API_URL;


type NewLoggedFood = {
  meal_id: number | null;
  product_id: number | null;
  quantity_grams: number | null;
  meal_type: "breakfast" | "lunch" | "dinner" | "snack";
};

  
async function handleResponse(response: Response) {
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function getProducts() {
  const response = await fetch(`${API_URL}/products`);
  return handleResponse(response);
}

export async function getMeals() {
  const response = await fetch(`${API_URL}/meals`);
  return handleResponse(response);
}

export async function getMealProducts(id: number) {
  const response = await fetch(`${API_URL}/meal_products/${id}`);
  return handleResponse(response);
}

export async function addProduct(newProduct: {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}) {
  const response = await fetch(`${API_URL}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newProduct),
  });

  return handleResponse(response);
}

export async function importOpenFoodFactsProduct(product: {
  external_id: string;
  name: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  quantity_grams: number;
  meal_type: "breakfast" | "lunch" | "dinner" | "snack";
}) {
  const response = await fetch(`${API_URL}/products/import-open-food-facts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(product),
  });

  return handleResponse(response);
}

export async function addMeal(newMeal: {
  name: string;
  products: { product_id: number; quantity_grams: number }[];
}) {
  const response = await fetch(`${API_URL}/meals`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newMeal),
  });

  return handleResponse(response);
}

export async function removeProduct(id: number) {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: "DELETE",
  });

  return handleResponse(response);
}

export async function removeMeal(id: number) {
  const response = await fetch(`${API_URL}/meals/${id}`, {
    method: "DELETE",
  });

  return handleResponse(response);
}

export async function getLoggedFood(formattedDate: string) {
  const response = await fetch(
    `${API_URL}/logged_food?date=${formattedDate}`
  );
  return handleResponse(response);
}

export async function addLoggedFood(food: NewLoggedFood) {
  const response = await fetch(`${API_URL}/logged_food`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(food),
  });

  return handleResponse(response);
}

export async function removeLoggedFood(id: number) {
  const response = await fetch(`${API_URL}/logged_food/${id}`, {
    method: "DELETE",
  });

  return handleResponse(response);
}

export async function getCalorieProgress(startDate: string, endDate: string) {
  const response = await fetch(
    `${API_URL}/progress/calories?start_date=${startDate}&end_date=${endDate}`
  );
  return handleResponse(response);
}

export async function getWeightEntries() {
  const response = await fetch(`${API_URL}/weight`);
  return handleResponse(response);
}

export async function addWeight(weight: number, loggedDate: string) {
  const response = await fetch(`${API_URL}/weight`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ weight, logged_date: loggedDate }),
  });

  return handleResponse(response);
}