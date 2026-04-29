const cloud = require("./utils/cloud");
const session = require("./utils/session");

App({
  globalData: {
    session: session.getSession(),
    userInfo: null,
    userRole: "tourist",
    roleLabels: session.roleLabels,
  },

  onLaunch() {
    cloud.initCloud();
    this.refreshSession();
  },

  refreshSession() {
    const currentSession = session.getSession();

    this.globalData.session = currentSession;
    this.globalData.userInfo = currentSession.userInfo || null;
    this.globalData.userRole = currentSession.role;
    this.globalData.roleLabels = session.roleLabels;

    return currentSession;
  },

  setRole(role) {
    const currentSession = session.getSession();
    const nextSession = {
      ...currentSession,
      role: session.normalizeRole(role),
    };

    if (!nextSession.isAuthenticated) {
      nextSession.role = "tourist";
    }

    session.setSession(nextSession);
    this.refreshSession();
  },

  checkLogin(options = {}) {
    const currentSession = this.refreshSession();
    if (currentSession.isAuthenticated) {
      return true;
    }

    const redirect = encodeURIComponent(options.redirect || "");
    wx.navigateTo({
      url: `/pages/login/login${redirect ? `?redirect=${redirect}` : ""}`,
    });
    return false;
  },

  logout() {
    session.clearSession();
    this.refreshSession();
    wx.switchTab({ url: "/pages/index/index" });
  },
});
