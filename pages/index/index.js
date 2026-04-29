const api = require('../../utils/live-api');
const mock = require('../../utils/mock');
const util = require('../../utils/util');

Page({
  data: {
    banners: mock.banners.map(b => ({ ...b, icon: b.icon || '🚩', description: b.desc || b.description, bg_color: b.bgColor || b.bg_color })),
    notices: mock.notices.slice(0, 3),
    products: [],
    knowledge: mock.getRandomKnowledge(),
    funcItems: [
      { id: 1, name: '红色传承', desc: '红色遗址·故事·影音', icon: '🚩', color: '#B71C1C', url: '/pages/red-culture/red-culture' },
      { id: 2, name: '数字乡村', desc: '村情数据·村务公开', icon: '📊', color: '#4A6741', url: '/pages/digital-village/digital-village' },
      { id: 3, name: '乡村产业', desc: '特产·直播·助农', icon: '🌾', color: '#C8A96E', url: '/pages/industry/industry' },
      { id: 4, name: '便民服务', desc: '社保·医保·缴费', icon: '🏠', color: '#D4A017', url: '/pages/service/service' }
    ]
  },

  onLoad() {
    this.loadLatest();
  },

  onShow() {
    this.loadLatest();
  },

  loadLatest() {
    Promise.all([
      api.getBanners().catch(() => null),
      api.getNotices().catch(() => null),
      api.getProducts().catch(() => null),
      api.getRandomKnowledge().catch(() => null)
    ]).then(([banners, notices, products, knowledge]) => {
      if (banners && banners.length) {
        this.setData({ banners });
      }
      if (notices && notices.length) {
        this.setData({ notices: notices.slice(0, 3) });
      }
      if (products && products.length) {
        this.setData({ products: products.slice(0, 4) });
      }
      if (knowledge) {
        this.setData({ knowledge });
      }
    }).catch(() => {});
  },

  onNoticeTap(e) {
    const item = e.currentTarget.dataset.item;
    util.showDetail(item.title, item.content);
  },

  onMoreNotice() {
    wx.showToast({ title: '更多公告开发中', icon: 'none' });
  },

  onProductTap(e) {
    const item = e.currentTarget.dataset.item;
    util.showDetail(item.name,
      '产地：' + item.origin + '\n' +
      '农户：' + item.farmer + '\n' +
      '价格：¥' + item.price + '/' + item.unit + '\n\n' +
      '前往"乡村产业"页面可下单预订。'
    );
  },

  onMoreProduct() {
    wx.switchTab({ url: '/pages/industry/industry' });
  },

  onCallCadre() {
    util.makeCall('13800001111');
  }
});
