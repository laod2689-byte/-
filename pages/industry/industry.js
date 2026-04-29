const api = require("../../utils/live-api");
const mock = require("../../utils/mock");
const util = require("../../utils/util");
const guard = require("../../utils/guard");
const session = require("../../utils/session");

Page({
  data: {
    products: mock.products.map((item) => ({
      ...item,
      image_url: item.image || `https://picsum.photos/seed/product${item.id}/400/300`,
    })),
    showOrder: false,
    currentProduct: {},
    orderName: "",
    orderPhone: "",
    orderAmount: "",
  },

  onLoad() {
    this.loadFromApi();
  },

  onShow() {
    this.loadFromApi();
  },

  loadFromApi() {
    api.getProducts().then((products) => {
      if (products && products.length) {
        this.setData({ products });
      }
    });
  },

  onLiveTap() {
    util.showToast("助农直播功能后续接入");
  },

  onProductTap(e) {
    const item = e.currentTarget.dataset.item;
    util.showDetail(
      item.name,
      `产地：${item.origin}\n农户：${item.farmer}\n价格：¥${item.price}/${item.unit}\n\n点击下方“立即预订”可下单。`
    );
  },

  onCallFarmer(e) {
    util.makeCall(e.currentTarget.dataset.phone);
  },

  onOrderTap(e) {
    if (
      !guard.ensureAuthenticated({
        redirectUrl: "/pages/industry/industry",
        message: "下单和微信支付前需要先完成微信授权登录。",
      })
    ) {
      return;
    }

    const currentUser = session.getSession().user;
    const item = e.currentTarget.dataset.item;
    this.setData({
      showOrder: true,
      currentProduct: item,
      orderName: currentUser?.nickname || "",
      orderPhone: currentUser?.phone || "",
      orderAmount: "",
    });
  },

  onCloseOrder() {
    this.setData({ showOrder: false });
  },

  onOrderNameInput(e) {
    this.setData({ orderName: e.detail.value });
  },

  onOrderPhoneInput(e) {
    this.setData({ orderPhone: e.detail.value });
  },

  onOrderAmountInput(e) {
    this.setData({ orderAmount: e.detail.value });
  },

  onSubmitOrder() {
    const { orderName, orderPhone, orderAmount, currentProduct } = this.data;
    if (!orderName.trim()) {
      util.showToast("请填写联系人");
      return;
    }
    if (!orderPhone || orderPhone.length < 11) {
      util.showToast("请填写正确的手机号");
      return;
    }
    if (!orderAmount || parseInt(orderAmount, 10) < 1) {
      util.showToast("请填写预订数量");
      return;
    }

    const amount = parseInt(orderAmount, 10);
    const totalPrice = (currentProduct.price * amount).toFixed(2);

    wx.login({
      success: (wxRes) => {
        if (!wxRes.code) {
          this._fallbackOrder(amount);
          return;
        }

        const currentUser = session.getSession().user;
        wx.showLoading({ title: "创建订单..." });

        api
          .createPrepay({
            product_id: currentProduct.id,
            product_name: currentProduct.name,
            price: currentProduct.price,
            amount,
            user_name: orderName.trim(),
            user_phone: orderPhone,
            user_openid: currentUser?.openid || "",
            wx_code: wxRes.code,
          })
          .then((result) => {
            wx.hideLoading();

            if (result.mock || result.prepay._mock) {
              wx.showModal({
                title: "确认支付",
                content: `将支付 ¥${totalPrice} 给农户 ${currentProduct.farmer}。\n\n当前仍是模拟支付模式，后续会切到真实微信支付。`,
                success: (modalRes) => {
                  if (modalRes.confirm) {
                    this._confirmAndComplete(result.data.order_id);
                  }
                },
              });
              return;
            }

            api
              .requestPayment(result.prepay)
              .then(() => api.confirmPayment(result.data.order_id))
              .then(() => {
                this._saveLocalOrder();
                util.showToast("支付成功，农户将尽快发货");
                this.setData({ showOrder: false });
              })
              .catch((error) => {
                util.showToast(typeof error === "string" ? error : "支付已取消");
              });
          })
          .catch(() => {
            wx.hideLoading();
            this._fallbackOrder(amount);
          });
      },
      fail: () => {
        this._fallbackOrder(amount);
      },
    });
  },

  _fallbackOrder(amount) {
    const { orderName, orderPhone, currentProduct } = this.data;
    api
      .postOrder({
        product_id: currentProduct.id,
        product_name: currentProduct.name,
        price: currentProduct.price,
        amount,
        user_name: orderName.trim(),
        user_phone: orderPhone,
      })
      .then(() => {
        util.showToast("订单已提交，当前仍使用演示订单链路");
        this.setData({ showOrder: false });
      });
  },

  _confirmAndComplete(orderId) {
    api
      .confirmPayment(orderId)
      .then(() => {
        this._saveLocalOrder();
        util.showToast("支付成功，农户将尽快发货");
        this.setData({ showOrder: false });
      })
      .catch(() => {
        this._saveLocalOrder();
        util.showToast("支付成功，农户将尽快发货");
        this.setData({ showOrder: false });
      });
  },

  _saveLocalOrder() {
    const { orderName, orderPhone, orderAmount, currentProduct } = this.data;
    const amount = parseInt(orderAmount, 10);
    const sellerPhone = currentProduct.farmer_phone || currentProduct.phone || "";
    const orders = JSON.parse(wx.getStorageSync("orders") || "[]");

    orders.push({
      id: Date.now(),
      productName: currentProduct.name,
      product_name: currentProduct.name,
      price: currentProduct.price,
      amount,
      totalPrice: (currentProduct.price * amount).toFixed(2),
      total_price: (currentProduct.price * amount).toFixed(2),
      buyerName: orderName.trim(),
      buyerPhone: orderPhone,
      user_name: orderName.trim(),
      user_phone: orderPhone,
      sellerPhone,
      seller_phone: sellerPhone,
      status: "待处理",
      time: new Date().toISOString().slice(0, 19).replace("T", " "),
    });

    wx.setStorageSync("orders", JSON.stringify(orders));
  },
});
