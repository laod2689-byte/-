const express = require("express");

const router = express.Router();
const db = require("../db");
const config = require("../config");
const { httpsGet, httpsPostXml, parseXml, buildXml, nonceStr, signPay } = require("../wechat");

const ORDER_STATUS = {
  pendingPayment: "待支付",
  pendingFulfillment: "待处理",
  shipped: "已发货",
  completed: "已完成",
};

function nowString() {
  return new Date().toISOString().slice(0, 19).replace("T", " ");
}

function hasRealMerchantConfig() {
  return Boolean(config.mch && config.mch.mch_id && !String(config.mch.mch_id).includes("你的商户号"));
}

function normalizeOrderStatus(status) {
  const value = String(status || "").trim();
  const map = {
    待支付: ORDER_STATUS.pendingPayment,
    pending_payment: ORDER_STATUS.pendingPayment,
    pendingPayment: ORDER_STATUS.pendingPayment,
    待处理: ORDER_STATUS.pendingFulfillment,
    pending_fulfillment: ORDER_STATUS.pendingFulfillment,
    pendingFulfillment: ORDER_STATUS.pendingFulfillment,
    已发货: ORDER_STATUS.shipped,
    shipped: ORDER_STATUS.shipped,
    已完成: ORDER_STATUS.completed,
    completed: ORDER_STATUS.completed,
  };
  return map[value] || value;
}

async function resolveOpenid({ userOpenid, wxCode, userPhone }) {
  if (userOpenid && String(userOpenid).length > 20) {
    return userOpenid;
  }

  if (!wxCode) {
    return "";
  }

  const wxUrl = `https://api.weixin.qq.com/sns/jscode2session?appid=${config.appid}&secret=${config.secret}&js_code=${wxCode}&grant_type=authorization_code`;
  const wxResult = await httpsGet(wxUrl);
  const openid = wxResult.openid || "";

  if (openid) {
    const user = db._getTable("users").find((item) => item.phone === userPhone);
    if (user && !user.openid) {
      user.openid = openid;
      db._save();
    }
  }

  return openid;
}

router.post("/pay/prepay", async (req, res) => {
  try {
    const { product_id, product_name, price, amount, user_name, user_phone, user_openid, wx_code } = req.body;

    if (!product_id || !user_name || !user_phone || !amount) {
      return res.status(400).json({ code: -1, msg: "缺少订单参数" });
    }

    const products = db._getTable("products");
    const product = products.find((item) => String(item.id) === String(product_id));
    if (!product) {
      return res.status(404).json({ code: -1, msg: "产品不存在" });
    }

    let openid = "";
    try {
      openid = await resolveOpenid({
        userOpenid: user_openid,
        wxCode: wx_code,
        userPhone: user_phone,
      });
    } catch (error) {
      console.error("[pay] resolve openid failed:", error.message);
    }

    if (!openid && hasRealMerchantConfig()) {
      return res.status(400).json({ code: -1, msg: "无法获取微信身份，请重新登录" });
    }

    const orderId = db._nextId("orders");
    const outTradeNo = `RV${Date.now()}${orderId}`;
    const unitPrice = parseFloat(price);
    const qty = parseInt(amount, 10);
    const totalPrice = parseFloat((unitPrice * qty).toFixed(2));
    const totalFen = Math.round(totalPrice * 100);
    const sellerPhone = product.farmer_phone || product.phone || "";

    const order = {
      id: orderId,
      out_trade_no: outTradeNo,
      product_id,
      product_name,
      price: unitPrice,
      amount: qty,
      total_price: totalPrice,
      user_name,
      user_phone,
      user_openid: openid || "",
      seller_phone: sellerPhone,
      status: ORDER_STATUS.pendingPayment,
      created_at: nowString(),
    };

    db._getTable("orders").push(order);
    db._save();

    if (!hasRealMerchantConfig()) {
      return res.json({
        code: 0,
        mock: true,
        data: {
          order_id: orderId,
          out_trade_no: outTradeNo,
          total_price: totalPrice,
          total_fen: totalFen,
        },
        prepay: {
          timeStamp: String(Math.floor(Date.now() / 1000)),
          nonceStr: nonceStr(),
          package: `prepay_id=mock_${outTradeNo}`,
          signType: "MD5",
          paySign: "MOCK_PAY_SIGN",
          _mock: true,
        },
        msg: "商户号未配置，使用模拟支付。配置 server/.env 或 server/config.js 后可切换到真实微信支付。",
      });
    }

    const clientIp = String(req.ip || req.connection.remoteAddress || "127.0.0.1").replace("::ffff:", "");
    const payParams = {
      appid: config.appid,
      mch_id: config.mch.mch_id,
      nonce_str: nonceStr(),
      body: product_name,
      out_trade_no: outTradeNo,
      total_fee: totalFen,
      spbill_create_ip: clientIp,
      notify_url: config.mch.notify_url,
      trade_type: "JSAPI",
      openid,
    };
    payParams.sign = signPay(payParams, config.mch.key);

    const payXml = buildXml(payParams);
    const payResultXml = await httpsPostXml("https://api.mch.weixin.qq.com/pay/unifiedorder", payXml);
    const payResult = parseXml(payResultXml);

    if (payResult.return_code !== "SUCCESS") {
      return res.status(400).json({ code: -1, msg: payResult.return_msg || "微信支付下单失败" });
    }
    if (payResult.result_code !== "SUCCESS") {
      return res.status(400).json({ code: -1, msg: payResult.err_code_des || "支付下单失败" });
    }

    const prepay = {
      appId: config.appid,
      timeStamp: String(Math.floor(Date.now() / 1000)),
      nonceStr: nonceStr(),
      package: `prepay_id=${payResult.prepay_id}`,
      signType: "MD5",
    };
    prepay.paySign = signPay(prepay, config.mch.key);

    res.json({
      code: 0,
      data: {
        order_id: orderId,
        out_trade_no: outTradeNo,
        total_price: totalPrice,
        total_fen: totalFen,
      },
      prepay: {
        timeStamp: prepay.timeStamp,
        nonceStr: prepay.nonceStr,
        package: prepay.package,
        signType: prepay.signType,
        paySign: prepay.paySign,
      },
    });
  } catch (error) {
    console.error("[pay] prepay failed:", error);
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.post("/pay/notify", (req, res) => {
  try {
    let xml = "";
    req.on("data", (chunk) => {
      xml += chunk;
    });
    req.on("end", () => {
      const notify = parseXml(xml);
      if (notify.return_code !== "SUCCESS" || notify.result_code !== "SUCCESS") {
        res.send("<xml><return_code><![CDATA[FAIL]]></return_code><return_msg><![CDATA[OK]]></return_msg></xml>");
        return;
      }

      const sign = notify.sign;
      delete notify.sign;
      const mySign = signPay(notify, config.mch.key);
      if (sign !== mySign) {
        res.send("<xml><return_code><![CDATA[FAIL]]></return_code><return_msg><![CDATA[签名错误]]></return_msg></xml>");
        return;
      }

      const outTradeNo = notify.out_trade_no;
      const order = db._getTable("orders").find((item) => item.out_trade_no === outTradeNo);
      if (order) {
        order.status = ORDER_STATUS.pendingFulfillment;
        order.transaction_id = notify.transaction_id;
        order.paid_at = nowString();
        db._save();
      }

      res.send("<xml><return_code><![CDATA[SUCCESS]]></return_code><return_msg><![CDATA[OK]]></return_msg></xml>");
    });
  } catch (error) {
    console.error("[pay] notify failed:", error);
    res.send("<xml><return_code><![CDATA[FAIL]]></return_code></xml>");
  }
});

router.post("/pay/confirm", (req, res) => {
  try {
    const { order_id } = req.body;
    const order = db._getTable("orders").find((item) => String(item.id) === String(order_id));
    if (!order) {
      return res.status(404).json({ code: -1, msg: "订单不存在" });
    }

    if (normalizeOrderStatus(order.status) === ORDER_STATUS.pendingPayment) {
      order.status = ORDER_STATUS.pendingFulfillment;
      order.paid_at = nowString();
      db._save();
    }

    res.json({ code: 0, msg: "支付确认成功" });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.get("/pay/orders", (req, res) => {
  try {
    const orders = db._getTable("orders").slice().sort((a, b) => (b.id || 0) - (a.id || 0));
    res.json({ code: 0, data: orders });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.get("/pay/orders/seller", (req, res) => {
  try {
    const { phone } = req.query;
    if (!phone) {
      return res.status(400).json({ code: -1, msg: "缺少手机号" });
    }

    const mine = db
      ._getTable("orders")
      .filter((item) => item.seller_phone === phone || item.sellerPhone === phone)
      .sort((a, b) => (b.id || 0) - (a.id || 0));

    res.json({ code: 0, data: mine });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

router.put("/pay/orders/:id/status", (req, res) => {
  try {
    const { id } = req.params;
    const normalizedStatus = normalizeOrderStatus(req.body.status);
    if (![ORDER_STATUS.shipped, ORDER_STATUS.completed].includes(normalizedStatus)) {
      return res.status(400).json({ code: -1, msg: "无效状态" });
    }

    const order = db._getTable("orders").find((item) => String(item.id) === String(id));
    if (!order) {
      return res.status(404).json({ code: -1, msg: "订单不存在" });
    }

    order.status = normalizedStatus;
    order.updated_at = nowString();
    db._save();

    res.json({ code: 0, msg: "状态更新成功" });
  } catch (error) {
    res.status(500).json({ code: -1, msg: error.message });
  }
});

module.exports = router;
