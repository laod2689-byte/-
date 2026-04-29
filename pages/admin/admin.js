const api = require("../../utils/live-api");
const mock = require("../../utils/mock");
const util = require("../../utils/util");
const guard = require("../../utils/guard");

Page({
  data: {
    overview: mock.adminOverview,
    pendingReviews: mock.pendingReviews,
    pendingRepairs: mock.pendingRepairs,
    allNotices: [],
    allProducts: [],
    showReview: false,
    showRepair: false,
    showNotice: false,
    showManageNotice: false,
    showManageProduct: false,
    noticeTitle: "",
    noticeContent: "",
  },

  onLoad() {
    if (!this.ensureCommittee()) {
      return;
    }
    this.loadFromApi();
  },

  onShow() {
    if (!this.ensureCommittee()) {
      return;
    }
    this.loadFromApi();
  },

  ensureCommittee() {
    const allowed = guard.ensureRole("committee", {
      redirectUrl: "/pages/admin/admin",
      deniedMessage: "仅村委可进入后台",
    });

    if (!allowed) {
      wx.switchTab({ url: "/pages/profile/profile" });
    }

    return allowed;
  },

  loadFromApi() {
    Promise.all([
      api.getAdminOverview().catch(() => null),
      api.getAdminReviews().catch(() => null),
      api.getRepairs().catch(() => null),
      api.getNotices().catch(() => null),
      api.getAllProducts().catch(() => null),
    ])
      .then(([overview, reviews, repairs, notices, products]) => {
        if (overview) this.setData({ overview });
        if (reviews && reviews.length) this.setData({ pendingReviews: reviews });
        if (repairs && repairs.length) {
          this.setData({
            pendingRepairs: repairs.filter((item) => item.status === "待处理"),
          });
        }
        if (notices) this.setData({ allNotices: notices });
        if (products) this.setData({ allProducts: products });
      })
      .catch(() => {});
  },

  onMenuTap(e) {
    const type = e.currentTarget.dataset.type;
    switch (type) {
      case "notice":
        this.setData({ showNotice: true, noticeTitle: "", noticeContent: "" });
        break;
      case "review":
        this.setData({ showReview: true });
        break;
      case "repair":
        this.setData({ showRepair: true });
        break;
      case "manageNotice":
        this.setData({ showManageNotice: true });
        break;
      case "manageProduct":
        this.setData({ showManageProduct: true });
        break;
      case "data":
        util.showToast("数据看板后续接入");
        break;
      default:
        break;
    }
  },

  onCloseReview() {
    this.setData({ showReview: false });
  },

  onApprove(e) {
    const id = e.currentTarget.dataset.id;
    const updated = this.data.pendingReviews.filter((item) => item.id !== id);
    this.setData({ pendingReviews: updated });
    api.putAdminReview(id, "已通过").then(() => {
      util.showToast("已通过审核");
    });
  },

  onReject(e) {
    const id = e.currentTarget.dataset.id;
    const updated = this.data.pendingReviews.filter((item) => item.id !== id);
    this.setData({ pendingReviews: updated });
    api.putAdminReview(id, "已拒绝").then(() => {
      util.showToast("已拒绝");
    });
  },

  onCloseRepair() {
    this.setData({ showRepair: false });
  },

  onMarkDone(e) {
    const id = e.currentTarget.dataset.id;
    const updated = this.data.pendingRepairs.filter((item) => item.id !== id);
    this.setData({ pendingRepairs: updated });
    api.putAdminRepair(id, "已处理").then(() => {
      util.showToast("已标记完成");
    });
  },

  onCloseNotice() {
    this.setData({ showNotice: false });
  },

  onNoticeTitleInput(e) {
    this.setData({ noticeTitle: e.detail.value });
  },

  onNoticeContentInput(e) {
    this.setData({ noticeContent: e.detail.value });
  },

  onSubmitNotice() {
    const { noticeTitle, noticeContent } = this.data;
    if (!noticeTitle.trim()) {
      util.showToast("请填写公告标题");
      return;
    }
    if (!noticeContent.trim()) {
      util.showToast("请填写公告内容");
      return;
    }

    api.postNotice({
      title: noticeTitle.trim(),
      content: noticeContent.trim(),
    }).then(() => {
      util.showToast("公告发布成功");
      this.setData({ showNotice: false, noticeTitle: "", noticeContent: "" });
      this.loadFromApi();
    });
  },

  onCloseManageNotice() {
    this.setData({ showManageNotice: false });
  },

  onDeleteNotice(e) {
    const id = e.currentTarget.dataset.id;
    util.showConfirm("确认删除", "确定要删除这条公告吗？").then((confirm) => {
      if (!confirm) return;
      api.deleteNotice(id).then(() => {
        util.showToast("公告已删除");
        this.loadFromApi();
      });
    });
  },

  onCloseManageProduct() {
    this.setData({ showManageProduct: false });
  },

  onDeleteProduct(e) {
    const id = e.currentTarget.dataset.id;
    util
      .showConfirm("确认下架", "确定要下架该产品吗？")
      .then((confirm) => {
        if (!confirm) return;
        api.deleteProduct(id).then(() => {
          util.showToast("产品已下架");
          this.loadFromApi();
        });
      });
  },
});
