// ===== 模拟数据 =====

// 轮播 Banner
const banners = [
  {
    id: 1,
    title: '红色遗址 · 革命纪念馆',
    desc: '传承红色基因，弘扬革命精神',
    bgColor: '#B71C1C',
    icon: '🚩'
  },
  {
    id: 2,
    title: '美丽乡村 · 田园风光',
    desc: '绿水青山就是金山银山',
    bgColor: '#4A6741',
    icon: '🌾'
  },
  {
    id: 3,
    title: '惠民通知 · 医保缴费开始',
    desc: '2026年度城乡居民医保缴费已启动',
    bgColor: '#C8A96E',
    icon: '📢'
  }
];

// 村镇公告
const notices = [
  {
    id: 1,
    title: '关于开展2026年度城乡居民医保缴费工作的通知',
    date: '2026-04-25',
    content: '根据上级统一部署，2026年度城乡居民基本医疗保险缴费工作现已启动。请广大村民于5月31日前完成缴费，个人缴费标准为350元/人。可通过村便民服务中心或手机端进行缴纳。'
  },
  {
    id: 2,
    title: '李家沟村道路硬化工程招标公告',
    date: '2026-04-20',
    content: '经村委会研究决定，对李家沟村主干道进行硬化改造，全长2.3公里，现面向社会公开招标。请有意向的施工单位于5月10日前到村委会报名。'
  },
  {
    id: 3,
    title: '五一期间红色遗址免费开放通知',
    date: '2026-04-18',
    content: '为庆祝五一劳动节，红色革命纪念馆将于5月1日至5月5日面向全体村民免费开放，开放时间：上午9:00-下午5:00。欢迎广大村民前来参观学习。'
  }
];

// 红色小知识
const redKnowledge = [
  { text: '李大钊在《新青年》上发表《我的马克思主义观》，系统介绍马克思主义。', source: '党史' },
  { text: '1935年遵义会议确立了毛泽东在红军和党中央的领导地位。', source: '党史' },
  { text: '全心全意为人民服务是中国共产党的根本宗旨。', source: '党建' },
  { text: '1949年10月1日，毛泽东在天安门城楼宣告中华人民共和国成立。', source: '党史' },
  { text: '红军不怕远征难，万水千山只等闲。— 毛泽东《七律·长征》', source: '诗词' }
];

// 红色遗址
const redSites = [
  { id: 1, name: '革命纪念馆', desc: '馆内陈列革命文物200余件', x: 150, y: 80 },
  { id: 2, name: '红军桥', desc: '1935年红军渡河旧址', x: 280, y: 160 },
  { id: 3, name: '烈士纪念碑', desc: '缅怀革命先烈', x: 100, y: 220 }
];

// 红色故事
const redStories = [
  {
    id: 1,
    title: '红军桥的故事',
    summary: '1935年红军长征途经我村，村民自发搭建木桥助红军过河...',
    image: 'https://picsum.photos/seed/story1/400/300',
    source: '村史资料',
    content: '1935年秋，中国工农红军长征途经我村。由于连日大雨，河水暴涨，原有的简易木桥被冲毁。消息传来，全村男女老少自发组织起来，砍树、运木、打桩，仅用一天一夜便在湍急的河流上架起了一座结实的木桥。红军将士顺利过河后，留下了"军民鱼水情"的佳话。这座桥后来被乡亲们亲切地称为"红军桥"，也成为我村最重要的红色遗迹。'
  },
  {
    id: 2,
    title: '老支书的革命回忆',
    summary: '老支书讲述那段火红的岁月，以及党和人民的血肉联系...',
    image: 'https://picsum.photos/seed/story2/400/300',
    source: '口述历史',
    content: '老支书王德胜今年92岁，1948年入党。他回忆说："那时候日子苦，但人心齐。党员带头干，群众跟着上。修水渠、开荒地、搞生产，没有一个人叫苦叫累。因为我们知道，跟着党走，日子一定会好起来。"老支书的讲述，让年轻一代深刻感受到信仰的力量。'
  },
  {
    id: 3,
    title: '地下交通站的秘密',
    summary: '我村一处看似普通的民房，曾是重要的地下交通站...',
    image: 'https://picsum.photos/seed/story3/400/300',
    source: '党史档案',
    content: '村东头一处青砖老宅，看似普通，却在革命战争年代发挥了重要作用。这里是地下党组织的重要交通站，先后传递情报200余次，掩护革命同志50余人。老宅主人李大爷一家三代人用实际行动守护着党的秘密，从未有过任何失误。至今，老宅墙上仍保留着当年的暗格痕迹。'
  }
];

// 红色影音
const redMedias = [
  { id: 1, title: '红色记忆纪录片', cover: 'https://picsum.photos/seed/media1/440/320', duration: '45分钟' },
  { id: 2, title: '老红军访谈录', cover: 'https://picsum.photos/seed/media2/440/320', duration: '30分钟' },
  { id: 3, title: '村史馆巡礼', cover: 'https://picsum.photos/seed/media3/440/320', duration: '20分钟' },
  { id: 4, title: '红色歌曲大合唱', cover: 'https://picsum.photos/seed/media4/440/320', duration: '15分钟' }
];

// 村情数据
const villageData = {
  population: 2860,
  landArea: 3200,
  partyMembers: 87,
  collectiveIncome: 156
};

// 村务公开
const villageAffairs = [
  { id: 1, title: '2026年第一季度财务收支明细', type: '财务公开', date: '2026-04-15' },
  { id: 2, title: '关于进一步加强耕地保护的通知', type: '政策文件', date: '2026-04-10' },
  { id: 3, title: '村委会2026年第三次会议纪要', type: '会议纪要', date: '2026-04-05' },
  { id: 4, title: '2025年度村集体经济收入分配方案', type: '财务公开', date: '2026-03-28' }
];

// 党员列表
const partyMembers = [
  { id: 1, name: '张建国', phone: '13800001111', role: '村支书', service: '党务咨询' },
  { id: 2, name: '李爱民', phone: '13800002222', role: '村主任', service: '村务服务' },
  { id: 3, name: '王红旗', phone: '13800003333', role: '党员', service: '农业技术指导' },
  { id: 4, name: '刘爱党', phone: '13800004444', role: '党员', service: '法律咨询' }
];

// 特产
const products = [
  {
    id: 1,
    name: '高山有机茶',
    price: 128,
    unit: '斤',
    origin: '李家沟茶园',
    farmer: '李大山',
    phone: '13800005555',
    image: 'https://picsum.photos/seed/tea/400/300',
    tag: '有机认证'
  },
  {
    id: 2,
    name: '土蜂蜜',
    price: 88,
    unit: '瓶',
    origin: '王家岭蜂场',
    farmer: '王蜜蜂',
    phone: '13800006666',
    image: 'https://picsum.photos/seed/honey/400/300',
    tag: '纯天然'
  },
  {
    id: 3,
    name: '红皮花生',
    price: 25,
    unit: '斤',
    origin: '河东沙地',
    farmer: '赵丰收',
    phone: '13800007777',
    image: 'https://picsum.photos/seed/peanut/400/300',
    tag: '特产'
  },
  {
    id: 4,
    name: '手工红薯粉',
    price: 18,
    unit: '斤',
    origin: '张家老作坊',
    farmer: '张老根',
    phone: '13800008888',
    image: 'https://picsum.photos/seed/noodle/400/300',
    tag: '手工制作'
  },
  {
    id: 5,
    name: '土鸡蛋',
    price: 45,
    unit: '盒/30枚',
    origin: '林下散养',
    farmer: '陈养鸡',
    phone: '13800009999',
    image: 'https://picsum.photos/seed/egg/400/300',
    tag: '散养'
  },
  {
    id: 6,
    name: '腌辣椒',
    price: 15,
    unit: '瓶',
    origin: '刘家酱园',
    farmer: '刘手艺',
    phone: '13800000001',
    image: 'https://picsum.photos/seed/chili/400/300',
    tag: '传统工艺'
  }
];

// 便民服务
const services = [
  { id: 'shebao', name: '社保查询', icon: '📋', color: '#B71C1C' },
  { id: 'yibao', name: '医保查询', icon: '🏥', color: '#B71C1C' },
  { id: 'yanglao', name: '养老认证', icon: '👴', color: '#C8A96E' },
  { id: 'shuidian', name: '水电缴费', icon: '💡', color: '#4A6741' },
  { id: 'zhengce', name: '政策查询', icon: '📜', color: '#D4A017' },
  { id: 'zhinan', name: '办事指南', icon: '📖', color: '#4A6741' }
];

// 政策列表
const policies = [
  {
    id: 1,
    title: '2026年城乡居民医保缴费标准及流程',
    date: '2026-04-20',
    summary: '个人缴费标准350元/人，缴费截止时间5月31日',
    content: '一、缴费标准：2026年度城乡居民基本医疗保险个人缴费标准为350元/人。二、缴费时间：即日起至2026年5月31日。三、缴费方式：1. 到村便民服务中心现场缴费；2. 通过微信"城市服务"模块在线缴费。四、待遇享受期：2026年1月1日至12月31日。'
  },
  {
    id: 2,
    title: '农村宅基地审批管理新规',
    date: '2026-04-15',
    summary: '简化审批流程，明确一户一宅原则',
    content: '根据最新规定，农村宅基地审批进一步简化流程。申请人只需提供身份证、户口本、原宅基地使用证，到村委会填写申请表即可。审批时间缩短至15个工作日。坚持"一户一宅"原则，新建住宅面积不得超过省定标准。'
  },
  {
    id: 3,
    title: '农业补贴政策明白纸',
    date: '2026-04-10',
    summary: '耕地地力保护补贴、农机购置补贴标准一览',
    content: '一、耕地地力保护补贴：每亩120元，补贴对象为拥有耕地承包权的种地农民。二、农机购置补贴：按机具价格的30%给予补贴，单机补贴上限5万元。三、实际种粮农民一次性补贴：根据实际种植面积核定。'
  }
];

// 打卡记录
const checkinRecords = [
  { id: 1, siteName: '革命纪念馆', date: '2026-04-25', time: '14:30' },
  { id: 2, siteName: '红军桥', date: '2026-04-20', time: '10:15' }
];

// 订单
const orders = [
  { id: 1, productName: '高山有机茶', amount: 2, price: 256, date: '2026-04-22', status: '已完成' },
  { id: 2, productName: '土蜂蜜', amount: 1, price: 88, date: '2026-04-18', status: '已发货' }
];

// 报修记录
const repairRecords = [
  { id: 1, type: '路灯损坏', desc: '村东头第三盏路灯不亮', date: '2026-04-24', status: '已处理' },
  { id: 2, type: '水管漏水', desc: '村委会门口水管渗漏', date: '2026-04-20', status: '处理中' }
];

// 管理后台数据
const adminOverview = {
  todayVisits: 128,
  pendingReview: 3,
  pendingRepair: 5,
  monthlyOrders: 42
};

const pendingReviews = [
  { id: 1, productName: '农家腊肉', farmer: '周大厨', applyDate: '2026-04-26' },
  { id: 2, productName: '手工豆腐干', farmer: '吴豆腐', applyDate: '2026-04-25' },
  { id: 3, productName: '野生菌干货', farmer: '郑山货', applyDate: '2026-04-24' }
];

const pendingRepairs = [
  { id: 1, reporter: '张三', type: '水管漏水', desc: '村西头水管破裂，水流不止', date: '2026-04-26' },
  { id: 2, reporter: '李四', type: '路灯不亮', desc: '村委会前第三个路灯不亮', date: '2026-04-25' },
  { id: 3, reporter: '王五', type: '路面破损', desc: '小学门口路面坑洼，存在安全隐患', date: '2026-04-24' },
  { id: 4, reporter: '赵六', type: '垃圾堆积', desc: '村南垃圾收集点溢满未处理', date: '2026-04-23' },
  { id: 5, reporter: '陈七', type: '电路故障', desc: '村北三户人家间歇性停电', date: '2026-04-22' }
];

// 导出
const mock = {
  banners,
  notices,
  redKnowledge,
  redSites,
  redStories,
  redMedias,
  villageData,
  villageAffairs,
  partyMembers,
  products,
  services,
  policies,
  checkinRecords,
  orders,
  repairRecords,
  adminOverview,
  pendingReviews,
  pendingRepairs,

  // 随机获取一条红色知识
  getRandomKnowledge() {
    return redKnowledge[Math.floor(Math.random() * redKnowledge.length)];
  }
};

module.exports = mock;
