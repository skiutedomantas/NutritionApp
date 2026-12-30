const API_URL = process.env.EXPO_PUBLIC_API_URL;
  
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