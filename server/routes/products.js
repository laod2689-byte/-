const express = require("express");

const router = express.Router();
const db = require("../db");

function nowString() {
  return new Date().toISOString().slice(0, 19).replace("T", " ");
}

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

router.get("/products", (req, res) => {
  try {
    const products = db
      ._getTable("products")
      .filter((item) => item.is_approved === 1 || item.isApproved === true)
      .sort((a, b) => (b.id || 0) - (a.id || 0));

    res.json({ code: 0, data: products });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.get("/products/all", (req, res) => {
  try {
    const products = db
      ._getTable("products")
      .slice()
      .sort((a, b) => (b.id || 0) - (a.id || 0));

    res.json({ code: 0, data: products });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.get("/products/mine", (req, res) => {
  try {
    const { phone } = req.query;
    if (!phone) {
      return res.status(400).json({ code: -1, msg: "缺少手机号" });
    }

    const mine = db
      ._getTable("products")
      .filter((item) => item.farmer_phone === phone || item.phone === phone)
      .sort((a, b) => (b.id || 0) - (a.id || 0));

    res.json({ code: 0, data: mine });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.post("/products/publish", (req, res) => {
  try {
    const { name, price, unit, origin, farmer, phone, tag, image } = req.body;

    if (!name || !price || !phone) {
      return res.status(400).json({ code: -1, msg: "请填写完整产品信息" });
    }

    const productId = db._nextId("products");
    const reviewId = db._nextId("product_reviews");
    const createdAt = nowString();

    const product = {
      id: productId,
      name: String(name).trim(),
      price: parseFloat(price),
      unit: unit || "斤",
      origin: origin || "",
      farmer: farmer || "",
      phone,
      farmer_phone: phone,
      image_url: image || `https://picsum.photos/seed/product${productId}/400/300`,
      tag: tag || "",
      is_approved: 0,
      review_status: "待审核",
      created_at: createdAt,
      updated_at: createdAt,
    };

    const review = {
      id: reviewId,
      product_id: productId,
      product_name: product.name,
      farmer: product.farmer,
      phone,
      apply_date: todayString(),
      status: "待审核",
      reviewer_phone: "",
      review_reason: "",
      created_at: createdAt,
      updated_at: createdAt,
    };

    db._getTable("products").push(product);
    db._getTable("product_reviews").push(review);
    db._save();

    res.json({ code: 0, data: product });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.delete("/products/:id", (req, res) => {
  try {
    const { id } = req.params;
    const products = db._getTable("products");
    const reviews = db._getTable("product_reviews");

    const nextProducts = products.filter((item) => String(item.id) !== String(id));
    const nextReviews = reviews.filter((item) => String(item.product_id) !== String(id));

    if (nextProducts.length === products.length) {
      return res.status(404).json({ code: -1, msg: "产品不存在" });
    }

    products.length = 0;
    products.push(...nextProducts);
    reviews.length = 0;
    reviews.push(...nextReviews);
    db._save();

    res.json({ code: 0, msg: "产品已下架" });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.post("/orders", (req, res) => {
  try {
    const { product_id, product_name, price, amount, user_name, user_phone } = req.body;

    if (!product_id || !user_name || !user_phone || !amount) {
      return res.status(400).json({ code: -1, msg: "请填写完整订单信息" });
    }

    const product = db._getTable("products").find((item) => String(item.id) === String(product_id));
    if (!product) {
      return res.status(404).json({ code: -1, msg: "产品不存在" });
    }

    const orderId = db._nextId("orders");
    const qty = parseInt(amount, 10);
    const unitPrice = parseFloat(price);
    const totalPrice = parseFloat((unitPrice * qty).toFixed(2));

    const order = {
      id: orderId,
      product_id,
      product_name,
      price: unitPrice,
      amount: qty,
      total_price: totalPrice,
      user_name,
      user_phone,
      seller_phone: product.farmer_phone || product.phone || "",
      status: "待处理",
      created_at: nowString(),
    };

    db._getTable("orders").push(order);
    db._save();

    res.json({ code: 0, data: { id: order.id, total_price: order.total_price } });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.get("/orders", (req, res) => {
  try {
    const orders = db
      ._getTable("orders")
      .slice()
      .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));

    res.json({ code: 0, data: orders });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.get("/orders/seller", (req, res) => {
  try {
    const { phone } = req.query;
    if (!phone) {
      return res.status(400).json({ code: -1, msg: "缺少手机号" });
    }

    const mine = db
      ._getTable("orders")
      .filter((item) => item.seller_phone === phone || item.sellerPhone === phone)
      .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));

    res.json({ code: 0, data: mine });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

module.exports = router;
