import { useEffect, useState } from "react";

function App() {

  const [products, setProducts] = useState([]);
  const [meals, setMeals] = useState([]);
  const [mealProducts, setMealProducts] = useState([{}]);
  const [search, isSearching] = useState('');

  async function addProduct(formData) {
    const productInfo = Object.fromEntries(formData);
  const newProduct = {
    name: productInfo.name,
    calories: productInfo.calories,
    protein: productInfo.protein,
    carbs: productInfo.carbs,
    fat: productInfo.fat,
  };
    const response = await fetch('http://localhost:3000/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newProduct),
    });
    await response.json();
    getProducts();
  } 

  async function addMeal(formData) {
  const mealInfo = Object.fromEntries(formData);

  const selectedProducts = formData.getAll('products');

  const mealProducts = selectedProducts.map((productId) => ({
    product_id: Number(productId),
    quantity_grams: Number(formData.get(`quantity_${productId}`))
  }));

  const newMeal = {
    name: mealInfo.name,
    products: mealProducts
  };

  try {
    const response = await fetch('http://localhost:3000/meals', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newMeal)
    });

    if (!response.ok) {
      throw new Error('Failed to create meal');
    }

    const data = await response.json();

    console.log('Meal created:', data);

    getMeals();

  } catch (error) {
    console.error('Error creating meal:', error);
  }
  }

  async function removeProduct(id){
    const response = await fetch(`http://localhost:3000/products/${id}`, {
      method: 'DELETE'
    });
    setProducts(products.filter((product)=> product.id !== id))
    await response.json();
  }

  async function removeMeal(id){
    const response = await fetch(`http://localhost:3000/meals/${id}`, {
      method: 'DELETE'
    });
    setMeals(meals.filter((meal)=> meal.id !== id))
    await response.json();
  }

  async function getProducts(){
      const response = await fetch("http://localhost:3000/products");
      const data = await response.json();
      
      setProducts(data);
  }

  async function getMeals(){
    const response = await fetch("http://localhost:3000/meals");
    const data = await response.json();

    setMeals(data);
  }

async function getMealProducts(id){
  const response = await fetch(`http://localhost:3000/meal_products/${id}`)
  const data = await response.json();

  setMealProducts(prev =>({
    ...prev,
    [id]: data
  }));

  console.log(mealProducts[1])
}

 useEffect(() => {
    getMeals();
  }, []);

 useEffect(() => {
    getProducts();
  }, []);

  return (
  <>
  <input type="text" onChange={(e)=>{isSearching(e.target.value)}} value={search} />

  <form action={addProduct} >
    <label htmlFor='name'></label>
    <input type="text" required name='name' />

    <label htmlFor='calories'></label>
    <input type="number"  required name='calories' />

    <label htmlFor='protein'></label>
    <input type="number" required name='protein' />

    <label htmlFor='carbs'></label>
    <input type="number" required name='carbs' />

    <label htmlFor='fat'></label>
    <input type="number" required name='fat' />
    
   <button type="submit">Add product</button>
  </form>


  {search === '' ?( 
    <div>
    {products.map((product)=>(
      <ul key={product.id}>
        <li>{product.name}</li>
        <li>{product.calories}</li>
        <li>{product.protein}</li>
        <li>{product.carbs}</li>
        <li>{product.fat}</li>
        <li><button onClick={() => removeProduct(product.id)}>Remove</button></li>
      </ul>
    ))}
  </div>
  ) : (
    <div>
    {products.filter((product)=>(
      product.name.toLowerCase().includes(search.toLowerCase())
    )
    ).map((product)=>(
      <ul key={product.id}>
        <li>{product.name}</li>
        <li>{product.calories}</li>
        <li>{product.protein}</li>
        <li>{product.carbs}</li>
        <li>{product.fat}</li>
        <li><button onClick={() => removeProduct(product.id)}>Remove</button></li>
      </ul>
    ))}
  </div>
  )}


      {meals.map((meal) => {
      const products = mealProducts[meal.id] || [];

      const totalCalories = products.reduce(
        (sum, item) => sum + (item.quantity_grams / 100) * item.calories,
        0);

      const totalProtein = products.reduce(
        (sum, item) => sum + (item.quantity_grams / 100) * item.protein,
        0);

      const totalCarbs = products.reduce(
        (sum, item) => sum + (item.quantity_grams / 100) * item.carbs,
        0);

      const totalFat = products.reduce(
        (sum, item) => sum + (item.quantity_grams / 100) * item.fat,
        0);

      return (
        <div key={meal.id}>
          <h3>{meal.name}</h3>

          <button onClick={() => getMealProducts(meal.id)}>
            See meal
          </button>

          <button onClick={() => removeMeal(meal.id)}>
            Remove
          </button>

          {products.map((item) => {
            const multiplier = item.quantity_grams / 100;

            return (
              <ul key={item.id}>
                <li>{item.name} {item.quantity_grams} grams</li>
                <li>Calories: {multiplier * item.calories}</li>
                <li>Protein: {multiplier * item.protein}g</li>
                <li>Carbs: {multiplier * item.carbs}g</li>
                <li>Fat: {multiplier * item.fat}g</li>
              </ul>
            );
          })}

          <h4>Meal totals</h4>
          <ul>
            <li>Total Calories: {totalCalories.toFixed(1)}</li>
            <li>Total Protein: {totalProtein.toFixed(1)}g</li>
            <li>Total Carbs: {totalCarbs.toFixed(1)}g</li>
            <li>Total Fat: {totalFat.toFixed(1)}g</li>
          </ul>
        </div>
      );
    })}

    <form action={addMeal} >
      <label htmlFor='name'></label>
      <input type="text" required name='name' />
      {products.map((product)=>(
        <ul key={product.id}>
          <li>{product.name}</li>
          <li> <label htmlFor={`quantity_${product.id}`}></label><input type="number" required id={`quantity_${product.id}`} name={`quantity_${product.id}`} /></li>
          <li> <label><input type="checkbox" name='products' value={product.id} />Add</label></li>
        </ul>
      ))}
    <button type="submit">Add meal</button>
  </form>
  </>
  )
}

export default App
