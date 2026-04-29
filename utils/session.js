const STORAGE_KEY = "session_v2";
const LEGACY_USER_KEY = "user";

const roleLabels = {
  tourist: "游客",
  villager: "村民",
  committee: "村委",
};

const roleAliases = {
  tourist: "tourist",
  villager: "villager",
  cadre: "committee",
  committee: "committee",
};

const backendRoleMap = {
  tourist: "tourist",
  villager: "villager",
  committee: "cadre",
};

function normalizeRole(role) {
  return roleAliases[role] || "tourist";
}

function toBackendRole(role) {
  return backendRoleMap[normalizeRole(role)] || "tourist";
}

function getAnonymousSession() {
  return {
    isAuthenticated: false,
    role: "tourist",
    roleLabel: roleLabels.tourist,
    user: null,
    userInfo: null,
    permissions: [],
  };
}

function buildSessionFromUser(user) {
  if (!user) {
    return getAnonymousSession();
  }

  const role = normalizeRole(user.role);
  const normalizedUser = {
    ...user,
    role,
    backendRole: user.backendRole || toBackendRole(role),
  };

  return {
    isAuthenticated: true,
    role,
    roleLabel: roleLabels[role] || roleLabels.tourist,
    user: normalizedUser,
    userInfo: {
      nickName: normalizedUser.nickname || normalizedUser.nickName || "微信用户",
      avatarUrl: normalizedUser.avatar || normalizedUser.avatarUrl || "",
    },
    permissions: getPermissions(role),
  };
}

function getPermissions(role) {
  const normalizedRole = normalizeRole(role);

  if (normalizedRole === "committee") {
    return ["browse", "order", "publish", "review", "admin"];
  }
  if (normalizedRole === "villager") {
    return ["browse", "order", "publish"];
  }
  return ["browse", "order"];
}

function setSession(nextSession) {
  wx.setStorageSync(STORAGE_KEY, nextSession);
  if (nextSession.user) {
    wx.setStorageSync(LEGACY_USER_KEY, nextSession.user);
  } else {
    wx.removeStorageSync(LEGACY_USER_KEY);
  }
}

function getSession() {
  const storedSession = wx.getStorageSync(STORAGE_KEY);
  if (storedSession && storedSession.role) {
    return {
      ...storedSession,
      role: normalizeRole(storedSession.role),
      roleLabel: roleLabels[normalizeRole(storedSession.role)] || roleLabels.tourist,
      permissions: storedSession.permissions || getPermissions(storedSession.role),
    };
  }

  const legacyUser = wx.getStorageSync(LEGACY_USER_KEY);
  if (legacyUser && legacyUser.phone) {
    const migratedSession = buildSessionFromUser(legacyUser);
    setSession(migratedSession);
    return migratedSession;
  }

  return getAnonymousSession();
}

function setSessionFromUser(user) {
  const nextSession = buildSessionFromUser(user);
  setSession(nextSession);
  return nextSession;
}

function clearSession() {
  wx.removeStorageSync(STORAGE_KEY);
  wx.removeStorageSync(LEGACY_USER_KEY);
}

function isAuthenticated() {
  return getSession().isAuthenticated;
}

function hasRole(role) {
  return getSession().role === normalizeRole(role);
}

module.exports = {
  roleLabels,
  normalizeRole,
  toBackendRole,
  getAnonymousSession,
  getSession,
  setSession,
  setSessionFromUser,
  clearSession,
  isAuthenticated,
  hasRole,
  getPermissions,
};
