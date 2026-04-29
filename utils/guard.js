const session = require("./session");

const ADMIN_PAGE = "/pages/admin/admin";
const LOGIN_PAGE = "/pages/login/login";

function normalizeUrl(url = "") {
  return (url || "").split("?")[0];
}

function goLogin(redirectUrl = "") {
  const redirect = redirectUrl ? `?redirect=${encodeURIComponent(redirectUrl)}` : "";
  wx.navigateTo({ url: `${LOGIN_PAGE}${redirect}` });
}

function ensureAuthenticated(options = {}) {
  if (session.isAuthenticated()) {
    return true;
  }

  wx.showModal({
    title: "需要登录",
    content: options.message || "请先完成微信授权登录后再继续。",
    confirmText: "去登录",
    success(res) {
      if (res.confirm) {
        goLogin(options.redirectUrl || "");
      }
    },
  });
  return false;
}

function ensureRole(role, options = {}) {
  if (!ensureAuthenticated(options)) {
    return false;
  }

  if (session.hasRole(role)) {
    return true;
  }

  wx.showToast({
    title: options.deniedMessage || "当前身份无权访问",
    icon: "none",
  });
  return false;
}

function ensurePageAccess(url) {
  const page = normalizeUrl(url);
  if (page === ADMIN_PAGE) {
    return ensureRole("committee", {
      redirectUrl: url,
      deniedMessage: "仅村委可进入后台",
    });
  }

  return true;
}

module.exports = {
  ensureAuthenticated,
  ensureRole,
  ensurePageAccess,
  goLogin,
  normalizeUrl,
};
