const express = require("express");
const axios = require("axios");
const { Pool } = require("pg");
require("dotenv").config();
const { metricsMiddleware, setupMetrics } = require('./metrics');

const app = express();
app.use(express.json());

setupMetrics(app, { serviceName: 'order-service', serviceVersion: '1.0.0' });

app.use(metricsMiddleware);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function init() {
  await pool.query(`
    CREATE SCHEMA IF NOT EXISTS order_service;

    CREATE TABLE IF NOT EXISTS order_service.orders(
      id SERIAL PRIMARY KEY,
      product_id VARCHAR(64) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

app.post("/orders", async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ error: "productId is required" });

    let product;
    try {
      const productRes = await axios.get(
        `${process.env.PRODUCT_SERVICE_URL}/${encodeURIComponent(productId)}`
      );
      product = productRes.data.data;
    } catch (err) {
      if (err.response && err.response.status === 404)
        return res.status(404).json({ error: "Product not found" });
      throw err;
    }

    const { rows } = await pool.query(
      `INSERT INTO order_service.orders(product_id)
       VALUES($1) RETURNING *`,
      [productId]
    );

    res.json({
      order: rows[0],
      product
    });
  } catch (err) {
    console.error("Create order error:", err.message);
    res.status(500).json({ error: "Failed to create order" });
  }
});

const PORT = process.env.PORT || 3004;
app.listen(PORT, async () => {
  try {
    await init();
  } catch (err) {
    console.error("DB init failed:", err.message);
  }
  console.log(`Order Service running on port ${PORT}`);
});