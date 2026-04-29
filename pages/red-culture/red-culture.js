const api = require('../../utils/api');
const mock = require('../../utils/mock');
const util = require('../../utils/util');

Page({
  data: {
    redSites: mock.redSites.map(s => ({ ...s, description: s.desc, image_url: s.image_url || 'https://picsum.photos/seed/site' + s.id + '/400/300', map_x: s.x, map_y: s.y })),
    redStories: mock.redStories.map(s => ({ ...s, image_url: s.image || s.image_url || ('https://picsum.photos/seed/story' + s.id + '/400/300') })),
    redMedias: mock.redMedias.map(m => ({ ...m, cover_url: m.cover || m.cover_url || ('https://picsum.photos/seed/media' + m.id + '/440/320') })),
    showCheckin: false,
    showPoster: false,
    showStory: false,
    currentStory: {},
    siteNames: mock.redSites.map(s => s.name),
    checkinSiteIndex: 0,
    checkinMsg: '',
    checkinDate: ''
  },

  onLoad() {
    this.loadFromApi();
  },

  loadFromApi() {
    Promise.all([
      api.getRedSites().catch(() => null),
      api.getRedStories().catch(() => null),
      api.getRedMedias().catch(() => null)
    ]).then(([sites, stories, medias]) => {
      if (sites && sites.length) {
        this.setData({ redSites: sites, siteNames: sites.map(s => s.name) });
      }
      if (stories && stories.length) {
        this.setData({ redStories: stories });
      }
      if (medias && medias.length) {
        this.setData({ redMedias: medias });
      }
    }).catch(() => {});
  },

  onSiteTap(e) {
    const item = e.currentTarget.dataset.item;
    util.showDetail(item.name, item.description || item.desc);
  },

  onStoryTap(e) {
    const item = e.currentTarget.dataset.item;
    this.setData({
      showStory: true,
      currentStory: item
    });
  },

  onCloseStory() {
    this.setData({ showStory: false });
  },

  onMediaTap(e) {
    const item = e.currentTarget.dataset.item;
    util.showToast('正在加载《' + item.title + '》...');
  },

  onCheckinTap() {
    const now = new Date();
    const dateStr = util.formatDate(now) + ' ' +
      String(now.getHours()).padStart(2, '0') + ':' +
      String(now.getMinutes()).padStart(2, '0');
    this.setData({
      showCheckin: true,
      showPoster: false,
      checkinMsg: '',
      checkinSiteIndex: 0,
      checkinDate: dateStr
    });
  },

  onCloseCheckin() {
    this.setData({ showCheckin: false, showPoster: false });
  },

  onCheckinSiteChange(e) {
    this.setData({ checkinSiteIndex: parseInt(e.detail.value) });
  },

  onCheckinMsgInput(e) {
    this.setData({ checkinMsg: e.detail.value });
  },

  onConfirmCheckin() {
    const siteName = this.data.siteNames[this.data.checkinSiteIndex];
    api.postCheckin({ site_name: siteName, message: this.data.checkinMsg }).then(() => {
      this.setData({ showPoster: true });
      util.showToast('打卡成功！可截图保存纪念海报');
    }).catch(() => {
      // API 不可用时仍显示海报
      this.setData({ showPoster: true });
      util.showToast('打卡成功！可截图保存纪念海报');
    });
  }
});
