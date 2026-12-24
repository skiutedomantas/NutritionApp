import { useEffect, useState } from "react";

function App() {

  const [products, setProducts] = useState([]);
  const [search, isSearching] = useState('');

  useEffect(()=> {
    async function getProducts(){
      try {
        const response = await fetch("http://localhost:3000/products");
        const data = await response.json();
        
        setProducts(data);
      } catch (error){
        console.log('Error fetching products', error)
      }
    }
    getProducts();
  },[])

  return (
  <>
  <input type="text" onChange={(e)=>{isSearching(e.target.value)}} value={search} />

  {search === '' ?( 
    <div>
    {products.map((product)=>(
      <ul key={product.id}>
        <li>{product.name}</li>
        <li>{product.calories}</li>
        <li>{product.protein}</li>
        <li>{product.carbs}</li>
        <li>{product.fat}</li>
      </ul>
    ))}
  </div>
  ) : (
    <div>
    {products.filter((product)=>(
      product.name.includes(search)
    )
    ).map((product)=>(
      <ul key={product.id}>
        <li>{product.name}</li>
        <li>{product.calories}</li>
        <li>{product.protein}</li>
        <li>{product.carbs}</li>
        <li>{product.fat}</li>
      </ul>
    ))}
  </div>
  )}
 
  </>
  )
}

export default App
