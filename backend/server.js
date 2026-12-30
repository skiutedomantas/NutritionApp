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

app.get('/meals', async (req, res)=>{
  try {
    const result = await pool.query('SELECT * FROM meals');
    res.json(result.rows);
  } catch (error){
      console.error(error);
      res.status(500).json({ error: "Database error" });
  }
})

app.get('/logged_food', async (req, res)=>{
  const {date} = req.query;
  try {
    const result = await pool.query('SELECT * FROM logged_food WHERE log_date = $1', [date]);
    res.json(result.rows);
  } catch (error){
      console.error(error);
      res.status(500).json({ error: "Database error" });
  }
})

app.get('/meal_products/:id', async (req, res)=>{
  const id = req.params.id;

  const result = await pool.query(
    `SELECT
      meal_products.id,
      meal_products.meal_id,
      meal_products.quantity_grams,
      products.id AS product_id,
      products.name,
      products.calories,
      products.protein,
      products.carbs,
      products.fat
    FROM meal_products
    JOIN products
      ON meal_products.product_id = products.id
    WHERE meal_products.meal_id = $1`,
    [id]
  );

    res.json(result.rows);
})

app.post('/meals', async (req, res) => {
  const { name, products } = req.body;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const mealResult = await client.query(
      `INSERT INTO meals (name)
       VALUES ($1)
       RETURNING id`,
      [name]
    );

    const mealId = mealResult.rows[0].id;

    for (const product of products) {
      await client.query(
        `INSERT INTO meal_products
         (meal_id, product_id, quantity_grams)
         VALUES ($1, $2, $3)`,
        [
          mealId,
          product.product_id,
          product.quantity_grams
        ]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Meal created successfully',
      mealId
    });

  } catch (error) {
    await client.query('ROLLBACK');

    console.error(error);
    res.status(500).json({ error: 'Could not create meal' });

  } finally {
    client.release();
  }
});

app.delete('/meals/:id', async (req, res)=> {
  const id = req.params.id;

  await pool.query('DELETE FROM meals WHERE id = $1', [id])

  res.status(200).json({message: 'Meal deleted'});
})

app.post("/logged_food", async (req, res) => {
  try {
    const {
      meal_id,
      product_id,
      quantity_grams,
      meal_type,
    } = req.body;

    const result = await pool.query(
      `INSERT INTO logged_food
        (meal_id, product_id, quantity_grams, meal_type)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [meal_id, product_id, quantity_grams, meal_type]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not log food." });
  }
});

app.delete("/logged_food/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM logged_food WHERE log_id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Logged food not found." });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not remove logged food." });
  }
});


app.listen(port, () => {
  console.log(`Server running on ${port}`)
})