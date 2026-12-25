const express = require('express');
const cors = require("cors");
const pool = require("./db");

const app = express();
const port = 3000;
app.use(cors());
app.use(express.json());

app.get('/products', async (req, res)=>{
  try {
    const result = await pool.query('SELECT * FROM products');
    res.json(result.rows);
  } catch (error){
      console.error(error);
      res.status(500).json({ error: "Database error" });
  }
})

app.post('/products', async (req, res)=>{
  const { name, calories, protein, carbs, fat } = req.body;

   const result = await pool.query(
      `INSERT INTO products (name, calories, protein, carbs, fat)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, calories, protein, carbs, fat]
    );

      res.status(201).json(result.rows[0]);
})

app.delete('/products/:id', async (req, res)=>{
  const id = req.params.id;

  await pool.query('DELETE FROM products WHERE id = $1',
      [id])
  
  res.status(200).json({ message: 'Product deleted' });
  });



app.listen(port, () => {
  console.log(`Server running on ${port}`)
})