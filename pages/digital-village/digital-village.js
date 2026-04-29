const api = require('../../utils/api');
const mock = require('../../utils/mock');
const util = require('../../utils/util');

Page({
  data: {
    villageData: { population: mock.villageData.population, land_area: mock.villageData.landArea, party_members: mock.villageData.partyMembers, collective_income: mock.villageData.collectiveIncome },
    partyMembers: mock.partyMembers,
    villageAffairs: mock.villageAffairs,
    affairTab: 'all',
    filteredAffairs: mock.villageAffairs,
    showCamera: false
  },

  onLoad() {
    this.loadFromApi();
  },

  loadFromApi() {
    Promise.all([
      api.getVillageData().catch(() => null),
      api.getVillageAffairs().catch(() => null),
      api.getPartyMembers().catch(() => null)
    ]).then(([villageData, villageAffairs, partyMembers]) => {
      if (villageData) {
        this.setData({ villageData });
      }
      if (villageAffairs && villageAffairs.length) {
        this.setData({ villageAffairs, filteredAffairs: villageAffairs });
      }
      if (partyMembers && partyMembers.length) {
        this.setData({ partyMembers });
      }
    }).catch(() => {});
  },

  onAffairTab(e) {
    const tab = e.currentTarget.dataset.tab;
    let filtered;
    if (tab === 'all') {
      filtered = this.data.villageAffairs;
    } else {
      filtered = this.data.villageAffairs.filter(a => a.type === tab);
    }
    this.setData({ affairTab: tab, filteredAffairs: filtered });
  },

  onAffairTap(e) {
    const item = e.currentTarget.dataset.item;
    util.showDetail(item.title, '类型：' + item.type + '\n日期：' + item.date + '\n\n详细内容请到村委会公告栏查阅。');
  },

  onCameraTap() {
    this.setData({ showCamera: true });
  },

  onCloseCamera() {
    this.setData({ showCamera: false });
  },

  onCallMember(e) {
    util.makeCall(e.currentTarget.dataset.phone);
  }
});
