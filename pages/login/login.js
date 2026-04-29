const api = require("../../utils/live-api");
const session = require("../../utils/session");

const app = getApp();

Page({
  data: {
    mode: "login",
    name: "",
    phone: "",
    role: "tourist",
    code: "",
    showCode: false,
    codeHint: "",
    redirectUrl: "",
    submitting: false,
  },

  onLoad(options = {}) {
    this.setData({
      redirectUrl: options.redirect ? decodeURIComponent(options.redirect) : "",
    });
    this.updateCodeVisibility();

    if (session.isAuthenticated()) {
      this.goAfterLogin();
    }
  },

  switchMode() {
    const nextMode = this.data.mode === "login" ? "register" : "login";
    this.setData({
      mode: nextMode,
      name: "",
      phone: "",
      code: "",
    });
    this.updateCodeVisibility();
  },

  onRoleChange(e) {
    const role = e.currentTarget.dataset.role || "tourist";
    this.setData({ role, code: "" });
    this.updateCodeVisibility();
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value });
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value });
  },

  onCodeInput(e) {
    this.setData({ code: e.detail.value });
  },

  updateCodeVisibility() {
    const { role, mode } = this.data;
    const needsCode = role !== "tourist";
    const roleName = role === "committee" ? "村委" : "村民";

    this.setData({
      showCode: needsCode,
      codeHint: needsCode
        ? mode === "login"
          ? `请输入${roleName}登录验证码`
          : `请输入${roleName}注册验证码`
        : "",
    });
  },

  onContinueGuest() {
    session.clearSession();
    app.refreshSession();
    this.goAfterLogin();
  },

  onSubmit() {
    if (this.data.submitting) {
      return;
    }

    const { mode, name, phone, role, code } = this.data;
    const normalizedPhone = (phone || "").trim();
    const displayName = (name || "").trim();
    const verifyCode = (code || "").trim();

    if (!normalizedPhone || normalizedPhone.length !== 11) {
      wx.showToast({ title: "请输入 11 位手机号", icon: "none" });
      return;
    }

    if (role !== "tourist" && !verifyCode) {
      wx.showToast({ title: "请输入验证码", icon: "none" });
      return;
    }

    if (mode === "register" && !displayName) {
      wx.showToast({ title: "请输入姓名", icon: "none" });
      return;
    }

    this.setData({ submitting: true });
    wx.showLoading({
      title: mode === "login" ? "登录中..." : "注册中...",
    });

    api
      .loginSession({
        mode,
        name: displayName,
        phone: normalizedPhone,
        role,
        code: verifyCode,
      })
      .then((user) => this.onLoginSuccess(user))
      .catch((error) => this.handleSubmitError(error));
  },

  onLoginSuccess(user) {
    wx.hideLoading();
    session.setSessionFromUser(user);
    app.refreshSession();
    this.setData({ submitting: false });

    wx.showToast({ title: "登录成功", icon: "success" });
    setTimeout(() => this.goAfterLogin(), 500);
  },

  handleSubmitError(error) {
    wx.hideLoading();
    this.setData({ submitting: false });
    wx.showToast({
      title: typeof error === "string" ? error : "登录失败，请稍后重试",
      icon: "none",
    });
  },

  goAfterLogin() {
    const { redirectUrl } = this.data;

    if (redirectUrl) {
      wx.redirectTo({
        url: redirectUrl,
        fail: () => {
          wx.switchTab({
            url: redirectUrl,
            fail: () => {
              wx.reLaunch({ url: "/pages/index/index" });
            },
          });
        },
      });
      return;
    }

    wx.switchTab({ url: "/pages/index/index" });
  },
});
