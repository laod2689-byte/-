const app = getApp();
const api = require("../../utils/live-api");
const util = require("../../utils/util");
const guard = require("../../utils/guard");
const session = require("../../utils/session");

Page({
  data: {
    isAuthenticated: false,
    userInfo: {},
    userRole: "tourist",
    roleLabel: "游客",
    orders: [],
    checkinRecords: [],
    repairRecords: [],
    myProducts: [],
    sellerOrders: [],
    showModal: false,
    modalTitle: "",
    modalType: "",
    showPublish: false,
    pubName: "",
    pubPrice: "",
    pubUnit: "斤",
    pubOrigin: "",
    pubTag: "",
    pubImage: "",
    notifications: [],
    unreadCount: 0,
  },

  onShow() {
    const currentSession = app.refreshSession();
    this.setData({
      isAuthenticated: currentSession.isAuthenticated,
      userInfo: currentSession.userInfo || {},
      userRole: currentSession.role,
      roleLabel: currentSession.roleLabel,
    });

    if (!currentSession.isAuthenticated) {
      this.resetPrivateData();
      return;
    }

    this.loadRecords();
    this.loadNotifications();
    if (currentSession.role === "villager") {
      this.loadVillagerData();
    } else {
      this.setData({ myProducts: [], sellerOrders: [] });
    }
  },

  resetPrivateData() {
    this.setData({
      orders: [],
      checkinRecords: [],
      repairRecords: [],
      myProducts: [],
      sellerOrders: [],
      notifications: [],
      unreadCount: 0,
      showModal: false,
      showPublish: false,
    });
  },

  getCurrentUser() {
    return session.getSession().user;
  },

  onGoLogin() {
    guard.goLogin("/pages/profile/profile");
  },

  loadNotifications() {
    const user = this.getCurrentUser();
    if (!user) return;

    api
      .getNotifications(user.phone)
      .then((list) => {
        const unread = (list || []).filter((item) => !item.read).length;
        this.setData({ notifications: list || [], unreadCount: unread });
      })
      .catch(() => {});
  },

  loadRecords() {
    const user = this.getCurrentUser();
    if (!user) return;
    const phone = user.phone;

    Promise.all([
      api.getOrders().catch(() => []),
      api.getCheckins().catch(() => []),
      api.getRepairs().catch(() => []),
    ])
      .then(([orders, checkinRecords, repairRecords]) => {
        const myOrders = (orders || []).filter(
          (item) =>
            item.user_phone === phone ||
            item.buyerPhone === phone ||
            item.userPhone === phone
        );
        const myRepairs = (repairRecords || []).filter(
          (item) => item.reporter_phone === phone || item.phone === phone
        );

        this.setData({
          orders: myOrders,
          checkinRecords: checkinRecords || [],
          repairRecords: myRepairs,
        });
      })
      .catch(() => {});
  },

  loadVillagerData() {
    const user = this.getCurrentUser();
    if (!user) return;

    Promise.all([
      api.getMyProducts(user.phone).catch(() => []),
      api.getSellerOrders(user.phone).catch(() => []),
    ])
      .then(([myProducts, sellerOrders]) => {
        this.setData({
          myProducts: myProducts || [],
          sellerOrders: sellerOrders || [],
        });
      })
      .catch(() => {});
  },

  onSwitchRole() {
    util.showToast("请退出登录后重新选择身份登录");
  },

  onMenuTap(e) {
    const type = e.currentTarget.dataset.type;

    if (!guard.ensureAuthenticated({ redirectUrl: "/pages/profile/profile" })) {
      return;
    }

    if (
      ["publish", "myProducts", "sellerOrders"].includes(type) &&
      !guard.ensureRole("villager", {
        redirectUrl: "/pages/profile/profile",
        deniedMessage: "仅村民可使用此功能",
      })
    ) {
      return;
    }

    if (type === "notice") {
      const user = this.getCurrentUser();
      this.setData({
        showModal: true,
        modalTitle: "消息通知",
        modalType: "notifications",
      });
      if (user) {
        api.markNotificationsRead(user.phone);
      }
      return;
    }

    if (type === "publish") {
      this.setData({ showPublish: true, pubImage: "" });
      return;
    }

    if (type === "myProducts") {
      this.setData({
        showModal: true,
        modalTitle: "我发布的产品",
        modalType: "myProducts",
      });
      return;
    }

    if (type === "sellerOrders") {
      this.setData({
        showModal: true,
        modalTitle: "客户订单",
        modalType: "sellerOrders",
      });
      return;
    }

    const titleMap = {
      order: "我的订单",
      checkin: "我的打卡",
      repair: "我的报修",
    };

    this.loadRecords();
    this.setData({
      showModal: true,
      modalTitle: titleMap[type] || "",
      modalType: type,
    });
  },

  onCloseModal() {
    this.setData({ showModal: false });
  },

  onClosePublish() {
    this.setData({ showPublish: false });
  },

  onPubNameInput(e) {
    this.setData({ pubName: e.detail.value });
  },

  onPubPriceInput(e) {
    this.setData({ pubPrice: e.detail.value });
  },

  onPubOriginInput(e) {
    this.setData({ pubOrigin: e.detail.value });
  },

  onPubTagInput(e) {
    this.setData({ pubTag: e.detail.value });
  },

  onPubUnitChange(e) {
    const units = ["斤", "瓶", "盒", "袋", "个", "箱"];
    this.setData({ pubUnit: units[e.detail.value] });
  },

  onChooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ["compressed"],
      sourceType: ["album", "camera"],
      success: (res) => {
        this.setData({ pubImage: res.tempFilePaths[0] });
      },
    });
  },

  onRemoveImage() {
    this.setData({ pubImage: "" });
  },

  onSubmitPublish() {
    if (
      !guard.ensureRole("villager", {
        redirectUrl: "/pages/profile/profile",
        deniedMessage: "仅村民可发布产品",
      })
    ) {
      return;
    }

    const user = this.getCurrentUser();
    const { pubName, pubPrice, pubUnit, pubOrigin, pubTag, pubImage } = this.data;

    if (!pubName.trim()) {
      util.showToast("请填写产品名称");
      return;
    }
    if (!pubPrice || parseFloat(pubPrice) <= 0) {
      util.showToast("请填写正确的价格");
      return;
    }

    api
      .publishProduct({
        name: pubName.trim(),
        price: pubPrice,
        unit: pubUnit,
        origin: pubOrigin.trim(),
        farmer: user.nickname,
        phone: user.phone,
        tag: pubTag.trim(),
        image: pubImage,
      })
      .then(() => {
        util.showToast("发布成功，等待村委审核");
        this.setData({
          showPublish: false,
          pubName: "",
          pubPrice: "",
          pubOrigin: "",
          pubTag: "",
          pubImage: "",
        });
        this.loadVillagerData();
      })
      .catch(() => {
        util.showToast("发布失败，请稍后重试");
      });
  },

  onShipOrder(e) {
    if (!guard.ensureRole("villager", { deniedMessage: "仅村民可发货" })) {
      return;
    }

    const id = e.currentTarget.dataset.id;
    api.putOrderStatus(id, "已发货").then(() => {
      util.showToast("已标记发货");
      this.loadVillagerData();
    });
  },

  onCompleteOrder(e) {
    if (!guard.ensureRole("villager", { deniedMessage: "仅村民可完成订单" })) {
      return;
    }

    const id = e.currentTarget.dataset.id;
    api.putOrderStatus(id, "已完成").then(() => {
      util.showToast("已标记完成");
      this.loadRecords();
      this.loadVillagerData();
    });
  },

  onAdminEntry() {
    if (
      !guard.ensureRole("committee", {
        redirectUrl: "/pages/admin/admin",
        deniedMessage: "仅村委可进入后台",
      })
    ) {
      return;
    }

    util.navTo("/pages/admin/admin");
  },

  onLogout() {
    util.showConfirm("提示", "确定要退出登录吗？").then((confirm) => {
      if (confirm) {
        app.logout();
      }
    });
  },
});
