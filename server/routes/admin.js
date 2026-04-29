const express = require("express");

const router = express.Router();
const db = require("../db");

const REVIEW_STATUS = {
  pending: "待审核",
  approved: "已通过",
  rejected: "已拒绝",
};

const REPAIR_STATUS = {
  pending: "待处理",
  done: "已处理",
};

function nowString() {
  return new Date().toISOString().slice(0, 19).replace("T", " ");
}

function normalizeReviewStatus(status) {
  const value = String(status || "").trim();
  const map = {
    待审核: REVIEW_STATUS.pending,
    pending: REVIEW_STATUS.pending,
    已通过: REVIEW_STATUS.approved,
    approved: REVIEW_STATUS.approved,
    已拒绝: REVIEW_STATUS.rejected,
    rejected: REVIEW_STATUS.rejected,
  };
  return map[value] || value;
}

function normalizeRepairStatus(status) {
  const value = String(status || "").trim();
  const map = {
    待处理: REPAIR_STATUS.pending,
    pending: REPAIR_STATUS.pending,
    已处理: REPAIR_STATUS.done,
    done: REPAIR_STATUS.done,
  };
  return map[value] || value;
}

function findReviewedProduct(review) {
  const products = db._getTable("products");

  if (review.product_id) {
    const matchedById = products.find((item) => String(item.id) === String(review.product_id));
    if (matchedById) {
      return matchedById;
    }
  }

  return (
    products.find((item) => {
      const sameName = String(item.name || "").trim() === String(review.product_name || "").trim();
      const samePhone = review.phone && String(item.phone || item.farmer_phone || "") === String(review.phone);
      const sameFarmer =
        review.farmer && String(item.farmer || "").trim() === String(review.farmer || "").trim();

      return sameName && (samePhone || sameFarmer);
    }) || null
  );
}

router.get("/admin/overview", (req, res) => {
  try {
    const reviews = db._getTable("product_reviews");
    const repairs = db._getTable("repair_requests");
    const orders = db._getTable("orders");

    res.json({
      code: 0,
      data: {
        todayVisits: Math.floor(Math.random() * 50) + 100,
        pendingReview: reviews.filter((item) => normalizeReviewStatus(item.status) === REVIEW_STATUS.pending)
          .length,
        pendingRepair: repairs.filter((item) => normalizeRepairStatus(item.status) === REPAIR_STATUS.pending)
          .length,
        monthlyOrders: orders.length,
      },
    });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.get("/admin/reviews", (req, res) => {
  try {
    const reviews = db
      ._getTable("product_reviews")
      .slice()
      .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));

    res.json({ code: 0, data: reviews });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.put("/admin/reviews/:id", (req, res) => {
  try {
    const { id } = req.params;
    const normalizedStatus = normalizeReviewStatus(req.body.status);
    const reason = String(req.body.reason || "");
    const reviewerPhone = String(req.body.reviewer_phone || "");

    if (![REVIEW_STATUS.approved, REVIEW_STATUS.rejected].includes(normalizedStatus)) {
      return res.status(400).json({ code: -1, msg: "状态值无效" });
    }

    const review = db._getTable("product_reviews").find((item) => String(item.id) === String(id));
    if (!review) {
      return res.status(404).json({ code: -1, msg: "审核单不存在" });
    }

    review.status = normalizedStatus;
    review.review_reason = reason;
    review.reviewer_phone = reviewerPhone;
    review.updated_at = nowString();

    const product = findReviewedProduct(review);
    if (product) {
      product.is_approved = normalizedStatus === REVIEW_STATUS.approved ? 1 : 0;
      product.isApproved = normalizedStatus === REVIEW_STATUS.approved;
      product.review_status = normalizedStatus;
      product.updated_at = nowString();
    }

    db._save();
    res.json({ code: 0, msg: "操作成功" });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.put("/admin/repairs/:id", (req, res) => {
  try {
    const { id } = req.params;
    const normalizedStatus = normalizeRepairStatus(req.body.status || REPAIR_STATUS.done);
    const repair = db._getTable("repair_requests").find((item) => String(item.id) === String(id));

    if (!repair) {
      return res.status(404).json({ code: -1, msg: "报修记录不存在" });
    }

    repair.status = normalizedStatus;
    repair.updated_at = nowString();
    db._save();

    res.json({ code: 0, msg: "操作成功" });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

module.exports = router;
