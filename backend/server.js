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

app.post('/products/import-open-food-facts', async (req, res) => {
  const {
      external_id,
      name,
      calories,
      protein,
      carbs,
      fat,
      quantity_grams,
      meal_type,
  } = req.body;

  const parsedQuantity = Number(quantity_grams);

  if (
      !external_id ||
      typeof name !== "string" ||
      !name.trim() ||
      !Number.isFinite(parsedQuantity) ||
      parsedQuantity <= 0 ||
      !["breakfast", "lunch", "dinner", "snack"].includes(meal_type)
  ) {
      return res.status(400).json({ error: "Invalid Open Food Facts product." });
  }

  const client = await pool.connect();

  try {
      await client.query("BEGIN");

      const existingProduct = await client.query(
        "SELECT * FROM products WHERE external_id = $1",
        [external_id]
      );

      let product = existingProduct.rows[0];

      if (!product) {
        const insertedProduct = await client.query(
          `INSERT INTO products
            (external_id, name, calories, protein, carbs, fat)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING *`,
          [external_id, name.trim(), calories, protein, carbs, fat]
        );

        product = insertedProduct.rows[0];
      }

      const loggedFood = await client.query(
        `INSERT INTO logged_food
          (meal_id, product_id, quantity_grams, meal_type)
         VALUES (NULL, $1, $2, $3)
         RETURNING *`,
        [product.id, parsedQuantity, meal_type]
      );

      await client.query("COMMIT");

      res.status(201).json({
        product,
        loggedFood: loggedFood.rows[0],
      });
  } catch (error) {
      await client.query("ROLLBACK");
      console.error(error);
      res.status(500).json({ error: "Could not import Open Food Facts product." });
  } finally {
      client.release();
  }
});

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

app.get('/progress/calories', async (req, res) => {
  const { start_date, end_date } = req.query;

  if (!start_date || !end_date) {
    return res.status(400).json({ error: "Start and end dates are required." });
  }

  try {
    const result = await pool.query(
      `WITH daily_calories AS (
        SELECT
          lf.log_date,
          CASE
            WHEN lf.meal_id IS NOT NULL THEN (
              SELECT COALESCE(SUM(mp.quantity_grams * p.calories / 100), 0)
              FROM meal_products mp
              JOIN products p ON p.id = mp.product_id
              WHERE mp.meal_id = lf.meal_id
            )
            WHEN lf.product_id IS NOT NULL THEN (
              COALESCE(p.calories, 0) * COALESCE(lf.quantity_grams, 0) / 100
            )
            ELSE 0
          END AS calories
        FROM logged_food lf
        LEFT JOIN products p ON p.id = lf.product_id
        WHERE lf.log_date BETWEEN $1::date AND $2::date
      )
      SELECT
        to_char(day, 'YYYY-MM-DD') AS date,
        COALESCE(SUM(daily_calories.calories), 0)::float AS calories
      FROM generate_series($1::date, $2::date, '1 day') AS day
      LEFT JOIN daily_calories ON daily_calories.log_date = day::date
      GROUP BY day
      ORDER BY day`,
      [start_date, end_date]
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load calorie progress." });
  }
});

app.get('/weight', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        id,
        weight,
        to_char(logged_date, 'YYYY-MM-DD') AS logged_date
       FROM weight_entries
       ORDER BY logged_date ASC, id ASC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load weight entries." });
  }
});

app.post('/weight', async (req, res) => {
  const weight = Number(req.body.weight);
  const logged_date = req.body.logged_date;

  if (!Number.isFinite(weight) || weight <= 0 || !logged_date) {
    return res.status(400).json({ error: "A valid weight and date are required." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO weight_entries (weight, logged_date)
       VALUES ($1, $2)
       RETURNING
         id,
         weight,
         to_char(logged_date, 'YYYY-MM-DD') AS logged_date`,
      [weight, logged_date]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not log weight." });
  }
});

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