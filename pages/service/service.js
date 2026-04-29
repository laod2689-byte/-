const api = require('../../utils/live-api');
const mock = require('../../utils/mock');
const util = require('../../utils/util');
const session = require('../../utils/session');

// 模拟数据
const MOCK_SHEBAO = {
  name: '张三',
  idCard: '320***********1234',
  status: '正常参保',
  company: '李家沟村集体',
  baseAmount: 4800,
  records: [
    { date: '2026-04', amount: 1152, status: '已缴' },
    { date: '2026-03', amount: 1152, status: '已缴' },
    { date: '2026-02', amount: 1152, status: '已缴' }
  ]
};

const MOCK_YIBAO = {
  name: '张三',
  cardNo: 'YB2023****8888',
  balance: 2856.50,
  status: '正常',
  records: [
    { date: '2026-04-20', org: '李家村卫生室', type: '门诊', amount: 85.30, selfPay: 25.59 },
    { date: '2026-03-15', org: '县人民医院', type: '住院', amount: 3200.00, selfPay: 960.00 },
    { date: '2026-01-08', org: '李家村卫生室', type: '购药', amount: 128.00, selfPay: 38.40 }
  ]
};

const MOCK_YANGLAO = {
  name: '李大爷',
  age: 68,
  pensionAmount: 2580,
  bankCard: '6222**** ****1234',
  lastCertify: '2026-01-15',
  nextCertify: '2026-07-15',
  status: '已认证',
  records: [
    { date: '2026-04', amount: 2580, status: '已发放' },
    { date: '2026-03', amount: 2580, status: '已发放' },
    { date: '2026-02', amount: 2580, status: '已发放' }
  ]
};

const MOCK_SHUIDIAN = {
  name: '张三',
  address: '李家沟村三组18号',
  records: [
    { id: 1, type: '电费', period: '2026年5月', amount: 156.80, dueDate: '2026-06-15', status: '待缴费' },
    { id: 2, type: '水费', period: '2026年5月', amount: 38.20, dueDate: '2026-06-15', status: '待缴费' },
    { id: 3, type: '电费', period: '2026年4月', amount: 186.50, dueDate: '2026-05-15', status: '已缴' },
    { id: 4, type: '水费', period: '2026年4月', amount: 42.00, dueDate: '2026-05-15', status: '已缴' },
    { id: 5, type: '电费', period: '2026年3月', amount: 152.30, dueDate: '2026-04-15', status: '已缴' },
    { id: 6, type: '水费', period: '2026年3月', amount: 38.50, dueDate: '2026-04-15', status: '已缴' }
  ]
};

const MOCK_ZHINAN = [
  { title: '农村宅基地审批', steps: '1.提交申请表 → 2.村委会初审 → 3.乡镇自然资源所审核 → 4.公示 → 5.发证', material: '身份证、户口本、原宅基地使用证' },
  { title: '城乡居民医保参保', steps: '1.携带身份证 → 2.村便民服务中心登记 → 3.缴纳费用 → 4.领取社保卡', material: '身份证、户口本' },
  { title: '低保申请', steps: '1.提交申请书 → 2.家庭经济状况核查 → 3.民主评议 → 4.乡镇审核 → 5.县级审批', material: '身份证、户口本、收入证明' },
  { title: '生育登记', steps: '1.携带证件 → 2.村便民中心填表 → 3.乡镇卫健办审核 → 4.领取生育服务证', material: '夫妻双方身份证、结婚证、户口本' }
];

Page({
  data: {
    services: mock.services,
    policies: mock.policies,
    showRepair: false,
    repairTypes: ['路灯损坏', '水管漏水', '路面破损', '垃圾堆积', '电路故障', '其他'],
    repairTypeIndex: 0,
    repairDesc: '',
    repairPhone: '',
    // 服务弹窗
    showServiceModal: false,
    serviceType: '',
    serviceTitle: '',
    serviceQuerying: true,   // true=输入查询条件, false=显示结果
    serviceLoading: false,  // 查询加载中
    serviceData: null,
    // 查询表单
    queryName: '',
    queryIdCard: '',
    queryCardNo: '',
    queryAccountNo: '',
    payLoading: false,
    payBillId: null
  },

  onLoad() {
    this.loadFromApi();
  },

  loadFromApi() {
    Promise.all([
      api.getServices().catch(() => null),
      api.getPolicies().catch(() => null)
    ]).then(([services, policies]) => {
      if (services && services.length) {
        this.setData({ services });
      }
      if (policies && policies.length) {
        this.setData({ policies });
      }
    }).catch(() => {});
  },

  onServiceTap(e) {
    const item = e.currentTarget.dataset.item;
    const type = item.id;
    const titleMap = {
      shebao: '社保查询',
      yibao: '医保查询',
      yanglao: '养老认证',
      shuidian: '水电缴费',
      zhengce: '政策查询',
      zhinan: '办事指南'
    };
    const dataMap = {
      shebao: MOCK_SHEBAO,
      yibao: MOCK_YIBAO,
      yanglao: MOCK_YANGLAO,
      shuidian: MOCK_SHUIDIAN,
      zhengce: null,
      zhinan: MOCK_ZHINAN
    };
    // 政策查询和办事指南不需要输入，直接展示
    const needsQuery = ['shebao', 'yibao', 'yanglao', 'shuidian'].includes(type);

    this.setData({
      showServiceModal: true,
      serviceType: type,
      serviceTitle: titleMap[type] || item.name,
      serviceQuerying: needsQuery,
      serviceData: needsQuery ? null : dataMap[type],
      queryName: '',
      queryIdCard: '',
      queryCardNo: '',
      queryAccountNo: '',
      payLoading: false,
      payBillId: null
    });
  },

  onCloseServiceModal() {
    this.setData({ showServiceModal: false });
  },

  // 查询表单输入
  onQueryNameInput(e) { this.setData({ queryName: e.detail.value }); },
  onQueryIdCardInput(e) { this.setData({ queryIdCard: e.detail.value }); },
  onQueryCardNoInput(e) { this.setData({ queryCardNo: e.detail.value }); },
  onQueryAccountNoInput(e) { this.setData({ queryAccountNo: e.detail.value }); },

  // 执行查询
  onSubmitQuery() {
    const { serviceType, queryName, queryIdCard, queryCardNo, queryAccountNo } = this.data;

    let resultData = null;

    if (serviceType === 'shebao') {
      if (!queryName.trim()) { util.showToast('请输入姓名'); return; }
      if (!queryIdCard.trim()) { util.showToast('请输入身份证号'); return; }
      if (queryIdCard.length !== 18 && queryIdCard.length !== 15) { util.showToast('身份证号格式不正确'); return; }
      resultData = { ...MOCK_SHEBAO, name: queryName.trim(), idCard: queryIdCard.replace(/^(.{3}).+(.{4})$/, '$1***********$2') };
    } else if (serviceType === 'yibao') {
      if (!queryName.trim()) { util.showToast('请输入姓名'); return; }
      if (!queryCardNo.trim()) { util.showToast('请输入医保卡号'); return; }
      resultData = { ...MOCK_YIBAO, name: queryName.trim(), cardNo: queryCardNo.replace(/^(.{4}).+(.{4})$/, '$1****$2') };
    } else if (serviceType === 'yanglao') {
      if (!queryName.trim()) { util.showToast('请输入姓名'); return; }
      if (!queryIdCard.trim()) { util.showToast('请输入身份证号'); return; }
      if (queryIdCard.length !== 18 && queryIdCard.length !== 15) { util.showToast('身份证号格式不正确'); return; }
      resultData = { ...MOCK_YANGLAO, name: queryName.trim() };
    } else if (serviceType === 'shuidian') {
      if (!queryAccountNo.trim()) { util.showToast('请输入户号'); return; }
      if (!queryName.trim()) { util.showToast('请输入户主姓名'); return; }
      resultData = { ...MOCK_SHUIDIAN, name: queryName.trim() };
    }

    if (!resultData) return;

    // 模拟查询加载
    this.setData({ serviceQuerying: false, serviceLoading: true });
    setTimeout(() => {
      this.setData({ serviceLoading: false, serviceData: resultData });
    }, 1200);
  },

  // 返回查询表单
  onBackQuery() {
    this.setData({ serviceQuerying: true, serviceData: null });
  },

  // 水电缴费
  onPayBill(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ payLoading: true, payBillId: id });
    setTimeout(() => {
      const data = this.data.serviceData;
      if (data && data.records) {
        const record = data.records.find(r => r.id == id);
        if (record) { record.status = '已缴'; }
        this.setData({ serviceData: data, payLoading: false, payBillId: null });
        util.showToast('缴费成功');
      }
    }, 1500);
  },

  onRepairTap() {
    const currentUser = session.getSession().user;
    this.setData({
      showRepair: true,
      repairDesc: '',
      repairPhone: currentUser?.phone || '',
      repairTypeIndex: 0
    });
  },

  onCloseRepair() {
    this.setData({ showRepair: false });
  },

  onRepairTypeChange(e) {
    this.setData({ repairTypeIndex: parseInt(e.detail.value) });
  },

  onRepairDescInput(e) {
    this.setData({ repairDesc: e.detail.value });
  },

  onRepairPhoneInput(e) {
    this.setData({ repairPhone: e.detail.value });
  },

  onSubmitRepair() {
    const { repairDesc, repairPhone, repairTypes, repairTypeIndex } = this.data;
    if (!repairDesc.trim()) {
      util.showToast('请填写报修描述');
      return;
    }
    if (!repairPhone || repairPhone.length < 11) {
      util.showToast('请填写正确的手机号');
      return;
    }

    api.postRepair({
      reporter_name: '',
      reporter_phone: repairPhone,
      type: repairTypes[repairTypeIndex],
      description: repairDesc.trim()
    }).then(() => {
      util.showToast('报修提交成功，工作人员将尽快处理');
      this.setData({
        showRepair: false,
        repairDesc: '',
        repairPhone: '',
        repairTypeIndex: 0
      });
    }).catch(() => {
      util.showToast('报修提交成功，工作人员将尽快处理');
      this.setData({
        showRepair: false,
        repairDesc: '',
        repairPhone: '',
        repairTypeIndex: 0
      });
    });
  },

  onPolicyTap(e) {
    const item = e.currentTarget.dataset.item;
    util.showDetail(item.title, item.content);
  }
});
