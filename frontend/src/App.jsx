import { useEffect, useState } from "react";

function App() {

  const [products, setProducts] = useState([]);
  const [meals, setMeals] = useState([]);
  const [search, isSearching] = useState('');

  async function addProduct(formData) {
    const productInfo = Object.fromEntries(formData);
    console.log(productInfo);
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

  async function removeProduct(id){
    const response = await fetch(`http://localhost:3000/products/${id}`, {
      method: 'DELETE'
    });
    setProducts(products.filter((product)=> product.id !== id))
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
        <li><button onClick={removeProduct}>Remove</button></li>
      </ul>
    ))}
  </div>
  )}

  <div>
    {meals.map((meal)=> (
      <ul key={meal.id}>
        <li>{meal.name}</li>
      </ul>
    ))}
  </div>
  </>
  )
}

export default App
