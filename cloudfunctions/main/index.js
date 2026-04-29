const cloud = require("wx-server-sdk");

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV,
});

const db = cloud.database();
const _ = db.command;

const COLLECTIONS = {
  users: "users",
  products: "products",
  reviews: "product_reviews",
  orders: "orders",
  notices: "notices",
  repairs: "repair_requests",
};

const VERIFY_CODES = {
  villager: "888888",
  committee: "666666",
};

function nowString() {
  return new Date().toISOString().slice(0, 19).replace("T", " ");
}

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

function ok(data) {
  return { code: 0, data };
}

function fail(msg) {
  return { code: -1, msg };
}

async function listCollection(name, where = {}, orderField = "createdAt") {
  const res = await db.collection(name).where(where).orderBy(orderField, "desc").get();
  return res.data || [];
}

async function getUserByOpenid(openid) {
  const res = await db.collection(COLLECTIONS.users).where({ openid }).limit(1).get();
  return (res.data || [])[0] || null;
}

async function getUserByPhoneRole(phone, role) {
  const res = await db
    .collection(COLLECTIONS.users)
    .where({ phone, role })
    .limit(1)
    .get();
  return (res.data || [])[0] || null;
}

async function handleAuthLogin(payload, wxContext) {
  const role = payload.role || "tourist";
  const phone = String(payload.phone || "").trim();
  const name = String(payload.name || "").trim();
  const code = String(payload.code || "").trim();
  const mode = payload.mode || "login";
  const openid = wxContext.OPENID;

  if (!openid) {
    return fail("未获取到微信身份");
  }

  if (!phone || phone.length !== 11) {
    return fail("请输入11位手机号");
  }

  if (role !== "tourist" && VERIFY_CODES[role] !== code) {
    return fail("验证码错误");
  }

  let user = await getUserByOpenid(openid);
  if (user) {
    return ok(user);
  }

  user = await getUserByPhoneRole(phone, role);

  if (!user && role === "tourist") {
    const createdAt = nowString();
    const createRes = await db.collection(COLLECTIONS.users).add({
      data: {
        openid,
        phone,
        role,
        nickname: name || `游客${phone.slice(-4)}`,
        avatar: "",
        createdAt,
        updatedAt: createdAt,
      },
    });

    return ok({
      _id: createRes._id,
      openid,
      phone,
      role,
      nickname: name || `游客${phone.slice(-4)}`,
      avatar: "",
      createdAt,
      updatedAt: createdAt,
    });
  }

  if (!user && mode === "register") {
    const createdAt = nowString();
    const createRes = await db.collection(COLLECTIONS.users).add({
      data: {
        openid,
        phone,
        role,
        nickname: name || phone,
        avatar: "",
        createdAt,
        updatedAt: createdAt,
      },
    });

    return ok({
      _id: createRes._id,
      openid,
      phone,
      role,
      nickname: name || phone,
      avatar: "",
      createdAt,
      updatedAt: createdAt,
    });
  }

  if (!user) {
    return fail("该手机号未注册，请先注册");
  }

  await db.collection(COLLECTIONS.users).doc(user._id).update({
    data: {
      openid,
      updatedAt: nowString(),
    },
  });

  return ok({
    ...user,
    openid,
    updatedAt: nowString(),
  });
}

async function handleListProducts(all = false, phone = "") {
  const where = all ? {} : { approvalStatus: "approved" };
  if (phone) {
    where.farmerPhone = phone;
  }
  const products = await listCollection(COLLECTIONS.products, where);
  return ok(
    products.map((item) => ({
      ...item,
      id: item._id,
      isApproved: item.approvalStatus === "approved",
      phone: item.farmerPhone,
      image_url: item.imageUrl,
    }))
  );
}

async function handlePublishProduct(payload) {
  const createdAt = nowString();
  const productData = {
    name: payload.name,
    price: parseFloat(payload.price),
    unit: payload.unit || "斤",
    origin: payload.origin || "",
    farmer: payload.farmer || "",
    farmerPhone: payload.phone,
    imageUrl: payload.image || "",
    tag: payload.tag || "",
    approvalStatus: "pending",
    createdAt,
    updatedAt: createdAt,
  };

  const productRes = await db.collection(COLLECTIONS.products).add({ data: productData });
  const reviewData = {
    productId: productRes._id,
    productName: productData.name,
    farmer: productData.farmer,
    phone: productData.farmerPhone,
    applyDate: todayString(),
    status: "待审核",
    reason: "",
    reviewerOpenid: "",
    createdAt,
    updatedAt: createdAt,
  };
  await db.collection(COLLECTIONS.reviews).add({ data: reviewData });

  return ok({
    ...productData,
    _id: productRes._id,
    id: productRes._id,
    phone: productData.farmerPhone,
    image_url: productData.imageUrl,
    isApproved: false,
  });
}

async function handleDeleteProduct(payload) {
  const id = String(payload.id || "");
  if (!id) return fail("缺少产品ID");
  await db.collection(COLLECTIONS.products).doc(id).remove();
  const reviews = await db.collection(COLLECTIONS.reviews).where({ productId: id }).get();
  for (const review of reviews.data || []) {
    await db.collection(COLLECTIONS.reviews).doc(review._id).remove();
  }
  return ok({ ok: true });
}

async function handleListOrders(phone = "") {
  const where = phone ? { sellerPhone: phone } : {};
  const orders = await listCollection(COLLECTIONS.orders, where);
  return ok(
    orders.map((item) => ({
      ...item,
      id: item._id,
      seller_phone: item.sellerPhone,
      user_phone: item.userPhone,
      user_name: item.userName,
      total_price: item.totalPrice,
      product_name: item.productName,
      created_at: item.createdAt,
    }))
  );
}

async function handleUpdateOrderStatus(payload) {
  const id = String(payload.id || "");
  const status = payload.status;
  if (!id || !status) return fail("缺少订单参数");

  await db.collection(COLLECTIONS.orders).doc(id).update({
    data: {
      status,
      updatedAt: nowString(),
    },
  });
  return ok({ ok: true });
}

async function handleListNotices() {
  const notices = await listCollection(COLLECTIONS.notices, {}, "date");
  return ok(
    notices.map((item) => ({
      ...item,
      id: item._id,
    }))
  );
}

async function handleCreateNotice(payload) {
  const data = {
    title: payload.title,
    content: payload.content,
    date: todayString(),
    createdAt: nowString(),
  };
  const res = await db.collection(COLLECTIONS.notices).add({ data });
  return ok({ ...data, _id: res._id, id: res._id });
}

async function handleDeleteNotice(payload) {
  const id = String(payload.id || "");
  if (!id) return fail("缺少公告ID");
  await db.collection(COLLECTIONS.notices).doc(id).remove();
  return ok({ ok: true });
}

async function handleListRepairs() {
  const repairs = await listCollection(COLLECTIONS.repairs);
  return ok(
    repairs.map((item) => ({
      ...item,
      id: item._id,
      reporter_phone: item.reporterPhone,
      reporter_name: item.reporterName,
      created_at: item.createdAt,
    }))
  );
}

async function handleCreateRepair(payload) {
  const data = {
    reporterName: payload.reporter_name || "",
    reporterPhone: payload.reporter_phone || payload.phone || "",
    type: payload.type || "",
    description: payload.description || payload.desc || "",
    status: "待处理",
    createdAt: nowString(),
    updatedAt: nowString(),
  };
  const res = await db.collection(COLLECTIONS.repairs).add({ data });
  return ok({ ...data, _id: res._id, id: res._id });
}

async function handleAdminOverview() {
  const reviews = await db.collection(COLLECTIONS.reviews).where({ status: "待审核" }).count();
  const repairs = await db.collection(COLLECTIONS.repairs).where({ status: "待处理" }).count();
  const orders = await db.collection(COLLECTIONS.orders).count();

  return ok({
    todayVisits: Math.floor(Math.random() * 50) + 100,
    pendingReview: reviews.total,
    pendingRepair: repairs.total,
    monthlyOrders: orders.total,
  });
}

async function handleListReviews() {
  const reviews = await listCollection(COLLECTIONS.reviews);
  return ok(
    reviews.map((item) => ({
      ...item,
      id: item._id,
      product_id: item.productId,
      product_name: item.productName,
      apply_date: item.applyDate,
    }))
  );
}

async function handleReviewProduct(payload, wxContext) {
  const id = String(payload.id || "");
  const status = payload.status;
  if (!id || !status) return fail("缺少审核参数");

  const reviews = await db.collection(COLLECTIONS.reviews).doc(id).get();
  const review = reviews.data;
  if (!review) return fail("审核单不存在");

  await db.collection(COLLECTIONS.reviews).doc(id).update({
    data: {
      status,
      reason: payload.reason || "",
      reviewerOpenid: wxContext.OPENID || "",
      updatedAt: nowString(),
    },
  });

  if (review.productId) {
    await db.collection(COLLECTIONS.products).doc(review.productId).update({
      data: {
        approvalStatus: status === "已通过" ? "approved" : "rejected",
        updatedAt: nowString(),
      },
    });
  }

  return ok({ ok: true });
}

async function handleUpdateRepair(payload) {
  const id = String(payload.id || "");
  const status = payload.status || "已处理";
  if (!id) return fail("缺少报修ID");

  await db.collection(COLLECTIONS.repairs).doc(id).update({
    data: {
      status,
      updatedAt: nowString(),
    },
  });
  return ok({ ok: true });
}

exports.main = async (event) => {
  try {
    const wxContext = cloud.getWXContext();
    const { action, payload = {} } = event || {};

    switch (action) {
      case "auth.login":
        return await handleAuthLogin(payload, wxContext);
      case "catalog.listProducts":
        return await handleListProducts(false);
      case "catalog.listMyProducts":
        return await handleListProducts(true, payload.phone);
      case "catalog.listAllProducts":
        return await handleListProducts(true);
      case "catalog.publishProduct":
        return await handlePublishProduct(payload);
      case "catalog.deleteProduct":
        return await handleDeleteProduct(payload);
      case "order.listOrders":
        return await handleListOrders();
      case "order.listSellerOrders":
        return await handleListOrders(payload.phone);
      case "order.updateStatus":
        return await handleUpdateOrderStatus(payload);
      case "content.listNotices":
        return await handleListNotices();
      case "content.createNotice":
        return await handleCreateNotice(payload);
      case "content.deleteNotice":
        return await handleDeleteNotice(payload);
      case "service.listRepairs":
        return await handleListRepairs();
      case "service.createRepair":
        return await handleCreateRepair(payload);
      case "admin.getOverview":
        return await handleAdminOverview();
      case "admin.listReviews":
        return await handleListReviews();
      case "admin.reviewProduct":
        return await handleReviewProduct(payload, wxContext);
      case "admin.updateRepair":
        return await handleUpdateRepair(payload);
      default:
        return fail(`未知 action: ${action}`);
    }
  } catch (error) {
    return fail(error.message || "云函数执行失败");
  }
};
