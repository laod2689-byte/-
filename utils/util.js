const guard = require("./guard");

function makeCall(phone) {
  if (!phone) {
    wx.showToast({ title: "暂无电话号码", icon: "none" });
    return;
  }

  wx.makePhoneCall({
    phoneNumber: phone,
    fail() {
      wx.showToast({ title: "拨号失败", icon: "none" });
    },
  });
}

function navTo(url) {
  if (!guard.ensurePageAccess(url)) {
    return;
  }

  wx.navigateTo({
    url,
    fail() {
      wx.switchTab({ url });
    },
  });
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function showToast(title, icon = "none") {
  wx.showToast({ title, icon, duration: 2000 });
}

function showConfirm(title, content) {
  return new Promise((resolve) => {
    wx.showModal({
      title,
      content,
      success(res) {
        resolve(res.confirm);
      },
      fail() {
        resolve(false);
      },
    });
  });
}

function showDetail(title, content) {
  wx.showModal({
    title,
    content,
    showCancel: false,
    confirmText: "我知道了",
  });
}

module.exports = {
  makeCall,
  navTo,
  formatDate,
  showToast,
  showConfirm,
  showDetail,
};
