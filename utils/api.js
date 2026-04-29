// ===== 本地数据 API —— 无需后端服务器 =====
// 所有数据通过 wx.storage 持久化，关掉小程序重开数据不丢失
// 微信登录 + 支付走 server 接口（需配置 AppSecret / 商户号）

const mock = require('./mock');
const runtimeConfig = require('./runtime-config');
const fs = wx.getFileSystemManager();
const USER_PATH = wx.env.USER_DATA_PATH;

// 后端服务器地址（开发环境）
const SERVER = runtimeConfig.API_BASE_URL;

// 通用请求封装
function request(url, options = {}) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: SERVER + url,
      method: options.method || 'GET',
      data: options.data || {},
      header: { 'Content-Type': 'application/json' },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 0) {
          resolve(res.data);
        } else {
          reject(res.data.msg || res.data.message || '请求失败');
        }
      },
      fail: (err) => {
        console.error('[API] 请求失败:', url, err);
        reject('网络连接失败，请确保后端服务已启动');
      }
    });
  });
}

// 持久化图片到本地文件系统，返回永久路径
function saveImage(tempPath) {
  return new Promise((resolve, reject) => {
    if (!tempPath) { resolve(''); return; }
    const ext = tempPath.split('.').pop() || 'jpg';
    const fileName = `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const destPath = `${USER_PATH}/${fileName}`;
    try {
      fs.saveFileSync(tempPath, destPath);
      resolve(destPath);
    } catch (e) {
      // saveFileSync 可能失败，尝试直接复制
      try {
        fs.copyFileSync(tempPath, destPath);
        resolve(destPath);
      } catch (e2) {
        console.error('图片保存失败:', e2);
        resolve(tempPath);  // 回退到临时路径
      }
    }
  });
}

// 从本地存储加载数据，没有则用 mock 初始化
function load(key, defaultData) {
  const stored = wx.getStorageSync(key);
  if (stored) return JSON.parse(stored);
  wx.setStorageSync(key, JSON.stringify(defaultData));
  return defaultData;
}

function save(key, data) {
  wx.setStorageSync(key, JSON.stringify(data));
}

function nextId(arr) {
  if (!arr || arr.length === 0) return 1;
  return Math.max(...arr.map(r => r.id || 0)) + 1;
}

// 初始化本地存储（首次使用写入 mock 数据）
const _banners = load('banners', mock.banners);
const _notices = load('notices', mock.notices);
const _products = load('products', mock.products);
const _orders = load('orders', []);
const _checkins = load('checkins', []);
const _repairs = load('repairs', []);
const _reviews = load('reviews', mock.pendingReviews);
let _users = load('users', []);

// 写入预置用户（游客用）
if (_users.length === 0) {
  _users = [
    { id: 1, nickname: '村民老张', phone: '13800001111', role: 'villager' },
    { id: 2, nickname: '游客小王', phone: '13900002222', role: 'tourist' },
    { id: 3, nickname: '干部老李', phone: '13833333333', role: 'cadre' }
  ];
  save('users', _users);
}

const VERIFY_CODE = { villager: '888888', cadre: '666666' };

// 添加通知（内部函数）
function addNotification(phone, message, type) {
  const notifications = JSON.parse(wx.getStorageSync('notifications') || '[]');
  notifications.push({
    id: nextId(notifications),
    phone,
    message,
    type: type || 'system',
    read: false,
    time: new Date().toISOString().slice(0, 19).replace('T', ' ')
  });
  save('notifications', notifications);
}

const api = {
  // ===== 认证 =====
  login(phone, role, code) {
    return new Promise((resolve, reject) => {
      const users = JSON.parse(wx.getStorageSync('users') || '[]');
      if (role !== 'tourist' && code !== VERIFY_CODE[role]) {
        reject('验证码错误'); return;
      }
      let user = users.find(u => u.phone === phone && u.role === role);
      if (!user) {
        if (role === 'tourist') {
          user = { id: nextId(users), nickname: '游客' + phone.slice(-4), phone, role };
          users.push(user);
          save('users', users);
        } else {
          reject('该手机号未注册，请先注册'); return;
        }
      }
      resolve(user);
    });
  },

  register(name, phone, role, code) {
    return new Promise((resolve, reject) => {
      const users = JSON.parse(wx.getStorageSync('users') || '[]');
      if (role !== 'tourist' && code !== VERIFY_CODE[role]) {
        reject('验证码错误'); return;
      }
      if (users.find(u => u.phone === phone)) {
        reject('该手机号已注册'); return;
      }
      const user = { id: nextId(users), nickname: name, phone, role };
      users.push(user);
      save('users', users);
      resolve(user);
    });
  },

  getUser(phone) {
    return new Promise((resolve, reject) => {
      const users = JSON.parse(wx.getStorageSync('users') || '[]');
      const user = users.find(u => u.phone === phone);
      if (!user) { reject('用户不存在'); return; }
      let productCount = 0, orderCount = 0;
      if (user.role === 'villager') {
        const products = JSON.parse(wx.getStorageSync('products') || '[]');
        productCount = products.filter(p => p.phone === phone).length;
        const orders = JSON.parse(wx.getStorageSync('orders') || '[]');
        orderCount = orders.filter(o => o.sellerPhone === phone).length;
      }
      resolve({ ...user, productCount, orderCount });
    });
  },

  // ===== 微信登录（真实 openid） =====
  wechatLogin(phone, role, code, wxCode, nickname, avatar) {
    return request('/auth/wechat-login', {
      method: 'POST',
      data: { phone, role, code, wxCode, nickname, avatar }
    }).then(res => res.data);
  },

  // ===== 微信支付 =====
  // 创建预支付订单
  createPrepay(orderData) {
    return request('/pay/prepay', {
      method: 'POST',
      data: orderData
    });
  },

  // 支付成功后确认
  confirmPayment(orderId) {
    return request('/pay/confirm', {
      method: 'POST',
      data: { order_id: orderId }
    });
  },

  // 请求微信支付
  requestPayment(prepay) {
    return new Promise((resolve, reject) => {
      wx.requestPayment({
        timeStamp: prepay.timeStamp,
        nonceStr: prepay.nonceStr,
        package: prepay.package,
        signType: prepay.signType || 'MD5',
        paySign: prepay.paySign,
        success: (res) => resolve(res),
        fail: (err) => {
          if (err.errMsg.includes('cancel')) {
            reject('用户取消支付');
          } else {
            reject(err.errMsg || '支付失败');
          }
        }
      });
    });
  },

  // ===== 轮播图 =====
  getBanners() { return Promise.resolve(mock.banners); },

  // ===== 公告 =====
  getNotices() {
    return Promise.resolve(JSON.parse(wx.getStorageSync('notices') || JSON.stringify(mock.notices)));
  },
  postNotice(data) {
    return new Promise(resolve => {
      const notices = JSON.parse(wx.getStorageSync('notices') || '[]');
      const today = new Date().toISOString().slice(0, 10);
      notices.unshift({ id: nextId(notices), title: data.title, content: data.content, date: today });
      save('notices', notices);
      resolve({ id: notices[0].id });
    });
  },
  deleteNotice(id) {
    return new Promise(resolve => {
      const notices = JSON.parse(wx.getStorageSync('notices') || '[]');
      save('notices', notices.filter(n => n.id != id));
      resolve({ ok: true });
    });
  },

  // ===== 红色知识 =====
  getRandomKnowledge() { return Promise.resolve(mock.getRandomKnowledge()); },

  // ===== 红色文化 =====
  getRedSites() { return Promise.resolve(mock.redSites); },
  getRedStories() { return Promise.resolve(mock.redStories); },
  getRedMedias() { return Promise.resolve(mock.redMedias); },

  // ===== 打卡 =====
  getCheckins() {
    return Promise.resolve(JSON.parse(wx.getStorageSync('checkins') || '[]'));
  },
  postCheckin(data) {
    return new Promise(resolve => {
      const checkins = JSON.parse(wx.getStorageSync('checkins') || '[]');
      const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
      checkins.unshift({
        id: nextId(checkins),
        siteName: data.site_name || data.siteName,
        message: data.message || '',
        date: now.slice(0, 10),
        time: now.slice(11, 16),
        created_at: now
      });
      save('checkins', checkins);
      resolve({ id: checkins[0].id });
    });
  },

  // ===== 数字乡村 =====
  getVillageData() { return Promise.resolve(mock.villageData); },
  getVillageAffairs() { return Promise.resolve(mock.villageAffairs); },
  getPartyMembers() { return Promise.resolve(mock.partyMembers); },

  // ===== 乡村产业 =====
  getProducts() {
    const all = JSON.parse(wx.getStorageSync('products') || JSON.stringify(mock.products));
    return Promise.resolve(all.filter(p => p.isApproved !== false));
  },
  getAllProducts() {
    return Promise.resolve(JSON.parse(wx.getStorageSync('products') || JSON.stringify(mock.products)));
  },
  getMyProducts(phone) {
    return request(`/products/mine?phone=${encodeURIComponent(phone)}`)
      .then(res => res.data)
      .catch(() => {
        const all = JSON.parse(wx.getStorageSync('products') || '[]');
        return all.filter(p => p.phone === phone);
      });
  },
  deleteProduct(id) {
    return new Promise(resolve => {
      const products = JSON.parse(wx.getStorageSync('products') || '[]');
      save('products', products.filter(p => p.id != id));
      // 同时删除关联的审核记录
      const reviews = JSON.parse(wx.getStorageSync('reviews') || '[]');
      save('reviews', reviews.filter(r => r.product_id != id));
      resolve({ ok: true });
    });
  },
  publishProduct(data) {
    return request('/products/publish', {
      method: 'POST',
      data
    }).then(res => res.data).catch(() => {
    return new Promise(async resolve => {
      const products = JSON.parse(wx.getStorageSync('products') || '[]');
      const id = nextId(products);
      const imagePath = data.image ? await saveImage(data.image) : '';
      const product = {
        id,
        name: data.name,
        price: parseFloat(data.price),
        unit: data.unit || '斤',
        origin: data.origin || '',
        farmer: data.farmer || '',
        phone: data.phone,
        image: imagePath || `https://picsum.photos/seed/product${id}/400/300`,
        tag: data.tag || '',
        isApproved: false  // 待审核
      };
      products.push(product);
      save('products', products);

      // 加入审核队列
      const reviews = JSON.parse(wx.getStorageSync('reviews') || '[]');
      reviews.push({
        id: nextId(reviews),
        productName: data.name,
        product_id: id,
        farmer: data.farmer,
        phone: data.phone,
        applyDate: new Date().toISOString().slice(0, 10),
        status: '待审核'
      });
      save('reviews', reviews);

      resolve(product);
    });
    });
  },
  getOrders() {
    return request('/orders')
      .then(res => res.data)
      .catch(() => JSON.parse(wx.getStorageSync('orders') || '[]'));
  },
  getSellerOrders(phone) {
    return request(`/pay/orders/seller?phone=${encodeURIComponent(phone)}`)
      .then(res => res.data)
      .catch(() => {
        const orders = JSON.parse(wx.getStorageSync('orders') || '[]');
        return orders.filter(o => o.sellerPhone === phone || o.seller_phone === phone);
      });
  },
  postOrder(data) {
    return request('/orders', {
      method: 'POST',
      data
    }).then(res => res.data).catch(() => {
    return new Promise(resolve => {
      const orders = JSON.parse(wx.getStorageSync('orders') || '[]');
      const products = JSON.parse(wx.getStorageSync('products') || '[]');
      const product = products.find(p => p.id == data.product_id);
      const sellerPhone = product ? product.phone : '';
      const order = {
        id: nextId(orders),
        product_id: data.product_id,
        productName: data.product_name,
        price: data.price,
        amount: data.amount,
        total_price: data.price * data.amount,
        user_name: data.user_name,
        user_phone: data.user_phone,
        sellerPhone: sellerPhone,
        status: '待处理',
        date: new Date().toISOString().slice(0, 10)
      };
      orders.unshift(order);
      save('orders', orders);
      resolve({ id: order.id, total_price: order.total_price });
    });
    });
  },
  putOrderStatus(id, status) {
    return request(`/pay/orders/${id}/status`, {
      method: 'PUT',
      data: { status }
    }).then(res => res.data).catch(() => {
      return new Promise(resolve => {
        const orders = JSON.parse(wx.getStorageSync('orders') || '[]');
        const order = orders.find(o => o.id == id);
        if (order) {
          order.status = status;
          save('orders', orders);
          const msgMap = {
            '已发货': `您的订单「${order.productName || order.product_name}」已发货，请注意查收。`,
            '已完成': `您的订单「${order.productName || order.product_name}」已完成，感谢您的惠顾。`
          };
          if (msgMap[status] && order.user_phone) {
            addNotification(order.user_phone, msgMap[status], 'order');
          }
        }
        resolve({ ok: true });
      });
    });
  },

  // ===== 便民服务 =====
  getServices() { return Promise.resolve(mock.services); },
  getPolicies() { return Promise.resolve(mock.policies); },
  getRepairs() {
    return Promise.resolve(JSON.parse(wx.getStorageSync('repairs') || JSON.stringify(mock.repairRecords)));
  },
  postRepair(data) {
    return new Promise(resolve => {
      const repairs = JSON.parse(wx.getStorageSync('repairs') || '[]');
      const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
      repairs.unshift({
        id: nextId(repairs),
        reporter: data.reporter_name || data.reporter || '',
        reporter_phone: data.reporter_phone || data.phone || '',
        type: data.type,
        desc: data.description || data.desc,
        description: data.description || data.desc,
        status: '待处理',
        date: now.slice(0, 10),
        created_at: now
      });
      save('repairs', repairs);
      resolve({ id: repairs[0].id });
    });
  },

  // ===== 管理后台 =====
  getAdminOverview() {
    return new Promise(resolve => {
      const reviews = JSON.parse(wx.getStorageSync('reviews') || '[]');
      const repairs = JSON.parse(wx.getStorageSync('repairs') || '[]');
      const orders = JSON.parse(wx.getStorageSync('orders') || '[]');
      resolve({
        todayVisits: Math.floor(Math.random() * 50) + 100,
        pendingReview: reviews.filter(r => r.status === '待审核').length,
        pendingRepair: repairs.filter(r => r.status === '待处理').length,
        monthlyOrders: orders.length
      });
    });
  },
  getAdminReviews() {
    return request('/admin/reviews')
      .then(res => res.data)
      .catch(() => JSON.parse(wx.getStorageSync('reviews') || '[]'));
  },
  putAdminReview(id, status) {
    return request(`/admin/reviews/${id}`, {
      method: 'PUT',
      data: { status }
    }).then(res => res.data).catch(() => {
      return new Promise(resolve => {
        const reviews = JSON.parse(wx.getStorageSync('reviews') || '[]');
        const review = reviews.find(r => r.id == id);
        if (review) {
          review.status = status;
          if (status === '已通过' && review.product_id) {
            const products = JSON.parse(wx.getStorageSync('products') || '[]');
            const product = products.find(p => p.id == review.product_id);
            if (product) { product.isApproved = true; save('products', products); }
            if (review.phone) {
              addNotification(review.phone, `您的农产品「${review.productName}」已通过审核，已上架展示。`, 'product');
            }
          }
          if (status === '已拒绝' && review.phone) {
            addNotification(review.phone, `您的农产品「${review.productName}」审核未通过，请联系村干部了解详情。`, 'product');
          }
          save('reviews', reviews);
        }
        resolve({ ok: true });
      });
    });
  },
  putAdminRepair(id, status) {
    return new Promise(resolve => {
      const repairs = JSON.parse(wx.getStorageSync('repairs') || '[]');
      const repair = repairs.find(r => r.id == id);
      if (repair) {
        repair.status = status;
        save('repairs', repairs);
        // 处理后通知报修人
        if (status === '已处理' && repair.reporter_phone) {
          addNotification(repair.reporter_phone,
            `您的报修（${repair.type || repair.description}）已处理完成，请查看。`, 'repair');
        }
      }
      resolve({ ok: true });
    });
  },

  // ===== 消息通知 =====
  getNotifications(phone) {
    return Promise.resolve(
      (JSON.parse(wx.getStorageSync('notifications') || '[]'))
        .filter(n => n.phone === phone)
        .sort((a, b) => b.id - a.id)
    );
  },
  markNotificationsRead(phone) {
    const notifications = JSON.parse(wx.getStorageSync('notifications') || '[]');
    let changed = false;
    notifications.forEach(n => {
      if (n.phone === phone && !n.read) { n.read = true; changed = true; }
    });
    if (changed) save('notifications', notifications);
    return Promise.resolve({ ok: true });
  },

  registerAccount(name, phone, role, code) {
    return request('/auth/register', {
      method: 'POST',
      data: { name, phone, role, code }
    }).then(res => res.data);
  }
};

module.exports = api;
