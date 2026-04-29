const api = require("./api");
const cloud = require("./cloud");
const session = require("./session");

function hasCloudReady() {
  return Boolean(wx.cloud && cloud.CLOUD_ENV_ID);
}

function unwrapCloudResult(res) {
  if (!res || !res.result) {
    throw new Error("云函数未返回结果");
  }
  if (res.result.code !== 0) {
    throw new Error(res.result.msg || "云函数调用失败");
  }
  return res.result.data;
}

function callCloud(action, payload = {}) {
  return wx.cloud
    .callFunction({
      name: "main",
      data: {
        action,
        payload,
      },
    })
    .then(unwrapCloudResult);
}

function fallback(handler) {
  return Promise.resolve().then(handler);
}

function isLocalBackendError(error) {
  const message = String(error || "");
  return (
    message.includes("后端服务已启动") ||
    message.includes("网络连接失败") ||
    message.includes("request:fail") ||
    message.includes("Failed to connect")
  );
}

function getRemoteLoginError(role) {
  if (role === "tourist") {
    return "当前未配置 CloudBase，且真机无法访问本机 localhost。已切换为开发态游客登录。";
  }
  return "当前未配置 CloudBase 或公网后端。村民/村委登录不能依赖 localhost，请先配置 CloudBase envId 或正式后端。";
}

function runWechatBoundLogin({ phone, role, code, name }) {
  return new Promise((resolve, reject) => {
    wx.login({
      success: (wxRes) => {
        if (!wxRes.code) {
          reject("未获取到微信登录凭证");
          return;
        }

        api
          .wechatLogin(
            phone,
            session.toBackendRole(role),
            code,
            wxRes.code,
            name || undefined
          )
          .then(resolve)
          .catch(reject);
      },
      fail: () => reject("微信登录失败，请稍后重试"),
    });
  });
}

function loginSession({ mode, name, phone, role, code }) {
  const normalizedRole = session.normalizeRole(role);

  if (hasCloudReady()) {
    return callCloud("auth.login", {
      mode,
      name,
      phone,
      role: normalizedRole,
      backendRole: session.toBackendRole(normalizedRole),
      code,
    });
  }

  if (mode === "register") {
    return api
      .registerAccount(name, phone, session.toBackendRole(normalizedRole), code)
      .then(() =>
        runWechatBoundLogin({
          phone,
          role: normalizedRole,
          code,
          name,
        })
      )
      .catch((error) => {
        if (normalizedRole === "tourist" && isLocalBackendError(error)) {
          return api.register(name || `游客${phone.slice(-4)}`, phone, "tourist", "");
        }
        throw isLocalBackendError(error) ? getRemoteLoginError(normalizedRole) : error;
      });
  }

  return runWechatBoundLogin({
    phone,
    role: normalizedRole,
    code,
    name,
  }).catch((error) => {
    if (normalizedRole === "tourist" && isLocalBackendError(error)) {
      return api.login(phone, "tourist", "");
    }
    throw isLocalBackendError(error) ? getRemoteLoginError(normalizedRole) : error;
  });
}

function getProducts() {
  return hasCloudReady() ? callCloud("catalog.listProducts") : fallback(() => api.getProducts());
}

function getMyProducts(phone) {
  return hasCloudReady()
    ? callCloud("catalog.listMyProducts", { phone })
    : fallback(() => api.getMyProducts(phone));
}

function getAllProducts() {
  return hasCloudReady()
    ? callCloud("catalog.listAllProducts")
    : fallback(() => api.getAllProducts());
}

function publishProduct(data) {
  return hasCloudReady()
    ? callCloud("catalog.publishProduct", data)
    : fallback(() => api.publishProduct(data));
}

function deleteProduct(id) {
  return hasCloudReady()
    ? callCloud("catalog.deleteProduct", { id })
    : fallback(() => api.deleteProduct(id));
}

function getOrders() {
  return hasCloudReady() ? callCloud("order.listOrders") : fallback(() => api.getOrders());
}

function getSellerOrders(phone) {
  return hasCloudReady()
    ? callCloud("order.listSellerOrders", { phone })
    : fallback(() => api.getSellerOrders(phone));
}

function putOrderStatus(id, status) {
  return hasCloudReady()
    ? callCloud("order.updateStatus", { id, status })
    : fallback(() => api.putOrderStatus(id, status));
}

function getAdminOverview() {
  return hasCloudReady()
    ? callCloud("admin.getOverview")
    : fallback(() => api.getAdminOverview());
}

function getAdminReviews() {
  return hasCloudReady()
    ? callCloud("admin.listReviews")
    : fallback(() => api.getAdminReviews());
}

function putAdminReview(id, status) {
  return hasCloudReady()
    ? callCloud("admin.reviewProduct", { id, status })
    : fallback(() => api.putAdminReview(id, status));
}

function getRepairs() {
  return hasCloudReady() ? callCloud("service.listRepairs") : fallback(() => api.getRepairs());
}

function postRepair(data) {
  return hasCloudReady()
    ? callCloud("service.createRepair", data)
    : fallback(() => api.postRepair(data));
}

function putAdminRepair(id, status) {
  return hasCloudReady()
    ? callCloud("admin.updateRepair", { id, status })
    : fallback(() => api.putAdminRepair(id, status));
}

function getNotices() {
  return hasCloudReady() ? callCloud("content.listNotices") : fallback(() => api.getNotices());
}

function postNotice(data) {
  return hasCloudReady()
    ? callCloud("content.createNotice", data)
    : fallback(() => api.postNotice(data));
}

function deleteNotice(id) {
  return hasCloudReady()
    ? callCloud("content.deleteNotice", { id })
    : fallback(() => api.deleteNotice(id));
}

module.exports = {
  ...api,
  loginSession,
  getProducts,
  getMyProducts,
  getAllProducts,
  publishProduct,
  deleteProduct,
  getOrders,
  getSellerOrders,
  putOrderStatus,
  getAdminOverview,
  getAdminReviews,
  putAdminReview,
  getRepairs,
  postRepair,
  putAdminRepair,
  getNotices,
  postNotice,
  deleteNotice,
};
