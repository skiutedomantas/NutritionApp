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

app.listen(port, () => {
  console.log(`Server running on ${port}`)
})