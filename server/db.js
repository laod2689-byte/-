const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'red_village.json');

// ===== 数据表 =====
let tables = {};

// 初始种子数据
function getSeedData() {
  return {
    users: [
      { id: 1, openid: null, nickname: '村民老张', avatar: '', role: 'villager', phone: '13800001111', created_at: '2026-04-01' },
      { id: 2, openid: null, nickname: '游客小王', avatar: '', role: 'tourist', phone: '13900002222', created_at: '2026-04-01' },
      { id: 3, openid: null, nickname: '干部老李', avatar: '', role: 'cadre', phone: '13800001111', created_at: '2026-04-01' }
    ],
    banners: [
      { id: 1, title: '红色遗址 · 革命纪念馆', description: '传承红色基因，弘扬革命精神', icon: '🚩', bg_color: '#B71C1C', sort_order: 1, is_active: 1 },
      { id: 2, title: '美丽乡村 · 田园风光', description: '绿水青山就是金山银山', icon: '🌾', bg_color: '#4A6741', sort_order: 2, is_active: 1 },
      { id: 3, title: '惠民通知 · 医保缴费开始', description: '2026年度城乡居民医保缴费已启动', icon: '📢', bg_color: '#C8A96E', sort_order: 3, is_active: 1 }
    ],
    notices: [
      { id: 1, title: '关于开展2026年度城乡居民医保缴费工作的通知', content: '根据上级统一部署，2026年度城乡居民基本医疗保险缴费工作现已启动。请广大村民于5月31日前完成缴费，个人缴费标准为350元/人。可通过村便民服务中心或手机端进行缴纳。', date: '2026-04-25' },
      { id: 2, title: '李家沟村道路硬化工程招标公告', content: '经村委会研究决定，对李家沟村主干道进行硬化改造，全长2.3公里，现面向社会公开招标。请有意向的施工单位于5月10日前到村委会报名。', date: '2026-04-20' },
      { id: 3, title: '五一期间红色遗址免费开放通知', content: '为庆祝五一劳动节，红色革命纪念馆将于5月1日至5月5日面向全体村民免费开放，开放时间：上午9:00-下午5:00。欢迎广大村民前来参观学习。', date: '2026-04-18' }
    ],
    red_knowledge: [
      { id: 1, text: '李大钊在《新青年》上发表《我的马克思主义观》，系统介绍马克思主义。', source: '党史' },
      { id: 2, text: '1935年遵义会议确立了毛泽东在红军和党中央的领导地位。', source: '党史' },
      { id: 3, text: '全心全意为人民服务是中国共产党的根本宗旨。', source: '党建' },
      { id: 4, text: '1949年10月1日，毛泽东在天安门城楼宣告中华人民共和国成立。', source: '党史' },
      { id: 5, text: '红军不怕远征难，万水千山只等闲。— 毛泽东《七律·长征》', source: '诗词' }
    ],
    red_sites: [
      { id: 1, name: '革命纪念馆', description: '馆内陈列革命文物200余件', image_url: 'https://picsum.photos/seed/museum/400/300', map_x: 150, map_y: 80 },
      { id: 2, name: '红军桥', description: '1935年红军渡河旧址', image_url: 'https://picsum.photos/seed/bridge/400/300', map_x: 280, map_y: 160 },
      { id: 3, name: '烈士纪念碑', description: '缅怀革命先烈', image_url: 'https://picsum.photos/seed/monument/400/300', map_x: 100, map_y: 220 }
    ],
    red_stories: [
      { id: 1, title: '红军桥的故事', summary: '1935年红军长征途经我村，村民自发搭建木桥助红军过河...', content: '1935年秋，中国工农红军长征途经我村。由于连日大雨，河水暴涨，原有的简易木桥被冲毁。消息传来，全村男女老少自发组织起来，砍树、运木、打桩，仅用一天一夜便在湍急的河流上架起了一座结实的木桥。红军将士顺利过河后，留下了"军民鱼水情"的佳话。这座桥后来被乡亲们亲切地称为"红军桥"，也成为我村最重要的红色遗迹。', source: '村史资料', image_url: 'https://picsum.photos/seed/story1/400/300' },
      { id: 2, title: '老支书的革命回忆', summary: '老支书讲述那段火红的岁月，以及党和人民的血肉联系...', content: '老支书王德胜今年92岁，1948年入党。他回忆说："那时候日子苦，但人心齐。党员带头干，群众跟着上。修水渠、开荒地、搞生产，没有一个人叫苦叫累。因为我们知道，跟着党走，日子一定会好起来。"老支书的讲述，让年轻一代深刻感受到信仰的力量。', source: '口述历史', image_url: 'https://picsum.photos/seed/story2/400/300' },
      { id: 3, title: '地下交通站的秘密', summary: '我村一处看似普通的民房，曾是重要的地下交通站...', content: '村东头一处青砖老宅，看似普通，却在革命战争年代发挥了重要作用。这里是地下党组织的重要交通站，先后传递情报200余次，掩护革命同志50余人。老宅主人李大爷一家三代人用实际行动守护着党的秘密，从未有过任何失误。至今，老宅墙上仍保留着当年的暗格痕迹。', source: '党史档案', image_url: 'https://picsum.photos/seed/story3/400/300' }
    ],
    red_medias: [
      { id: 1, title: '红色记忆纪录片', cover_url: 'https://picsum.photos/seed/media1/440/320', duration: '45分钟' },
      { id: 2, title: '老红军访谈录', cover_url: 'https://picsum.photos/seed/media2/440/320', duration: '30分钟' },
      { id: 3, title: '村史馆巡礼', cover_url: 'https://picsum.photos/seed/media3/440/320', duration: '20分钟' },
      { id: 4, title: '红色歌曲大合唱', cover_url: 'https://picsum.photos/seed/media4/440/320', duration: '15分钟' }
    ],
    village_data: [
      { id: 1, population: 2860, land_area: 3200, party_members: 87, collective_income: 156 }
    ],
    village_affairs: [
      { id: 1, title: '2026年第一季度财务收支明细', type: '财务公开', content: '收入合计：156万元；支出合计：98万元。详细明细请到村委会查阅。', date: '2026-04-15' },
      { id: 2, title: '关于进一步加强耕地保护的通知', type: '政策文件', content: '严格执行耕地保护制度，坚决遏制耕地"非农化"、防止"非粮化"。', date: '2026-04-10' },
      { id: 3, title: '村委会2026年第三次会议纪要', type: '会议纪要', content: '研究部署乡村振兴重点工作，讨论村道硬化工程方案。', date: '2026-04-05' },
      { id: 4, title: '2025年度村集体经济收入分配方案', type: '财务公开', content: '总收入298万元，其中40%用于村民分红，30%用于公益事业。', date: '2026-03-28' }
    ],
    party_members: [
      { id: 1, name: '张建国', phone: '13800001111', role: '村支书', service: '党务咨询' },
      { id: 2, name: '李爱民', phone: '13800002222', role: '村主任', service: '村务服务' },
      { id: 3, name: '王红旗', phone: '13800003333', role: '党员', service: '农业技术指导' },
      { id: 4, name: '刘爱党', phone: '13800004444', role: '党员', service: '法律咨询' }
    ],
    products: [
      { id: 1, name: '高山有机茶', price: 128, unit: '斤', origin: '李家沟茶园', farmer: '李大山', phone: '13800005555', farmer_phone: '13800005555', image_url: 'https://picsum.photos/seed/tea/400/300', tag: '有机认证', is_approved: 1 },
      { id: 2, name: '土蜂蜜', price: 88, unit: '瓶', origin: '王家岭蜂场', farmer: '王蜜蜂', phone: '13800006666', farmer_phone: '13800006666', image_url: 'https://picsum.photos/seed/honey/400/300', tag: '纯天然', is_approved: 1 },
      { id: 3, name: '红皮花生', price: 25, unit: '斤', origin: '河东沙地', farmer: '赵丰收', phone: '13800007777', farmer_phone: '13800007777', image_url: 'https://picsum.photos/seed/peanut/400/300', tag: '特产', is_approved: 1 },
      { id: 4, name: '手工红薯粉', price: 18, unit: '斤', origin: '张家老作坊', farmer: '张老根', phone: '13800008888', farmer_phone: '13800008888', image_url: 'https://picsum.photos/seed/noodle/400/300', tag: '手工制作', is_approved: 1 },
      { id: 5, name: '土鸡蛋', price: 45, unit: '盒/30枚', origin: '林下散养', farmer: '陈养鸡', phone: '13800009999', farmer_phone: '13800009999', image_url: 'https://picsum.photos/seed/egg/400/300', tag: '散养', is_approved: 1 },
      { id: 6, name: '腌辣椒', price: 15, unit: '瓶', origin: '刘家酱园', farmer: '刘手艺', phone: '13800000001', farmer_phone: '13800000001', image_url: 'https://picsum.photos/seed/chili/400/300', tag: '传统工艺', is_approved: 1 }
    ],
    services: [
      { id: 1, name: '社保查询', icon: '📋', color: '#B71C1C', sort_order: 1 },
      { id: 2, name: '医保查询', icon: '🏥', color: '#B71C1C', sort_order: 2 },
      { id: 3, name: '养老认证', icon: '👴', color: '#C8A96E', sort_order: 3 },
      { id: 4, name: '水电缴费', icon: '💡', color: '#4A6741', sort_order: 4 },
      { id: 5, name: '政策查询', icon: '📜', color: '#D4A017', sort_order: 5 },
      { id: 6, name: '办事指南', icon: '📖', color: '#4A6741', sort_order: 6 }
    ],
    policies: [
      { id: 1, title: '2026年城乡居民医保缴费标准及流程', summary: '个人缴费标准350元/人，缴费截止时间5月31日', content: '一、缴费标准：2026年度城乡居民基本医疗保险个人缴费标准为350元/人。二、缴费时间：即日起至2026年5月31日。三、缴费方式：1. 到村便民服务中心现场缴费；2. 通过微信"城市服务"模块在线缴费。四、待遇享受期：2026年1月1日至12月31日。', date: '2026-04-20' },
      { id: 2, title: '农村宅基地审批管理新规', summary: '简化审批流程，明确一户一宅原则', content: '根据最新规定，农村宅基地审批进一步简化流程。申请人只需提供身份证、户口本、原宅基地使用证，到村委会填写申请表即可。审批时间缩短至15个工作日。坚持"一户一宅"原则，新建住宅面积不得超过省定标准。', date: '2026-04-15' },
      { id: 3, title: '农业补贴政策明白纸', summary: '耕地地力保护补贴、农机购置补贴标准一览', content: '一、耕地地力保护补贴：每亩120元，补贴对象为拥有耕地承包权的种地农民。二、农机购置补贴：按机具价格的30%给予补贴，单机补贴上限5万元。三、实际种粮农民一次性补贴：根据实际种植面积核定。', date: '2026-04-10' }
    ],
    orders: [],
    repair_requests: [
      { id: 1, reporter_name: '张三', reporter_phone: '13911111111', type: '水管漏水', description: '村西头水管破裂，水流不止', status: '待处理', created_at: '2026-04-26 10:00:00' },
      { id: 2, reporter_name: '李四', reporter_phone: '13922222222', type: '路灯不亮', description: '村委会前第三个路灯不亮', status: '待处理', created_at: '2026-04-25 14:00:00' },
      { id: 3, reporter_name: '王五', reporter_phone: '13933333333', type: '路面破损', description: '小学门口路面坑洼，存在安全隐患', status: '待处理', created_at: '2026-04-24 09:00:00' },
      { id: 4, reporter_name: '赵六', reporter_phone: '13944444444', type: '垃圾堆积', description: '村南垃圾收集点溢满未处理', status: '待处理', created_at: '2026-04-23 16:00:00' },
      { id: 5, reporter_name: '陈七', reporter_phone: '13955555555', type: '电路故障', description: '村北三户人家间歇性停电', status: '待处理', created_at: '2026-04-22 11:00:00' }
    ],
    checkins: [],
    product_reviews: [
      { id: 1, product_name: '农家腊肉', farmer: '周大厨', apply_date: '2026-04-26', status: '待审核' },
      { id: 2, product_name: '手工豆腐干', farmer: '吴豆腐', apply_date: '2026-04-25', status: '待审核' },
      { id: 3, product_name: '野生菌干货', farmer: '郑山货', apply_date: '2026-04-24', status: '待审核' }
    ]
  };
}

// 尝试从文件加载，如果不存在则使用种子数据
function load() {
  if (fs.existsSync(DB_PATH)) {
    try {
      tables = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
      // 确保所有表都存在
      const seed = getSeedData();
      for (const key of Object.keys(seed)) {
        if (!tables[key]) tables[key] = seed[key];
      }
      console.log('[DB] 数据库已加载');
      return;
    } catch (e) {
      console.log('[DB] 数据文件损坏，重新初始化');
    }
  }
  tables = getSeedData();
  save();
  console.log('[DB] 数据库初始化完成，种子数据已写入');
}

function save() {
  fs.writeFileSync(DB_PATH, JSON.stringify(tables, null, 2), 'utf-8');
}

// ===== 类似 better-sqlite3 的查询接口 =====
// 支持: .all(), .get(), .run(...)

class Statement {
  constructor(table, operation, params) {
    this.table = table;
    this.operation = operation;
    this.params = params;
  }

  all() {
    return this._execute();
  }

  get() {
    const result = this._execute();
    return result.length > 0 ? result[0] : undefined;
  }

  run(...args) {
    const vals = args.length > 0 ? args : this.params;
    this._mutate(vals);
    const lastId = vals && vals.length > 0 ? tables[this.table].length : 0;
    return {
      lastInsertRowid: lastId,
      changes: 1
    };
  }

  _execute() {
    // 如果不是当前表的查询，返回全部
    let data = tables[this.table] || [];
    return [...data]; // 返回副本
  }

  _mutate(vals) {
    // 由调用者通过 db 方法处理
  }
}

// 解析假 SQL 语句提取意图
// 支持的 SQL 模式: SELECT * FROM table ORDER BY col DESC/ASC
// INSERT INTO table (cols) VALUES (vals)
// UPDATE table SET col = val WHERE id = ?
const db = {
  _nextId(table) {
    const rows = tables[table] || [];
    if (rows.length === 0) return 1;
    return Math.max(...rows.map(r => r.id || 0)) + 1;
  },

  prepare(sql) {
    // 解析 SQL 提取表名和操作
    const selectMatch = sql.match(/SELECT\s+\*\s+FROM\s+(\w+)/i);
    const countMatch = sql.match(/SELECT\s+COUNT\(\*\)\s+as\s+count\s+FROM\s+(\w+)/i);
    const insertMatch = sql.match(/INSERT\s+INTO\s+(\w+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)/i);
    const updateMatch = sql.match(/UPDATE\s+(\w+)\s+SET\s+(.+?)\s+WHERE\s+(.+)/i);
    const orderMatch = sql.match(/ORDER\s+BY\s+(\w+)\s*(DESC|ASC)?/i);
    const whereMatch = sql.match(/WHERE\s+(.+)/i);
    const limitMatch = sql.match(/LIMIT\s+(\d+)/i);

    const self = this;

    return {
      sql,
      table: selectMatch ? selectMatch[1] : (countMatch ? countMatch[1] : (insertMatch ? insertMatch[1] : (updateMatch ? updateMatch[1] : ''))),

      all() {
        if (countMatch) {
          const table = countMatch[1];
          let rows = [...(tables[table] || [])];
          // 处理 WHERE
          if (whereMatch) {
            rows = self._applyWhere(rows, whereMatch[1]);
          }
          return [{ count: rows.length }];
        }

        if (!selectMatch) return [];
        const table = selectMatch[1];
        let rows = [...(tables[table] || [])];

        // WHERE
        if (whereMatch) {
          rows = self._applyWhere(rows, whereMatch[1]);
        }

        // ORDER BY
        if (orderMatch) {
          const col = orderMatch[1];
          const dir = orderMatch[2] === 'DESC' ? -1 : 1;
          rows.sort((a, b) => {
            const va = a[col] != null ? a[col] : '';
            const vb = b[col] != null ? b[col] : '';
            if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
            return String(va).localeCompare(String(vb)) * dir;
          });
        }

        // LIMIT
        if (limitMatch) {
          rows = rows.slice(0, parseInt(limitMatch[1]));
        }

        return rows;
      },

      get() {
        const rows = this.all();
        return rows.length > 0 ? rows[0] : undefined;
      },

      run(...args) {
        if (insertMatch) {
          const table = insertMatch[1];
          const cols = insertMatch[2].split(',').map(c => c.trim());
          // 使用传入的参数而不是 SQL 中的占位符
          const vals = args.length > 0 ? args : insertMatch[3].split(',').map(v => v.trim().replace(/^['"]|['"]$/g, ''));
          const id = self._nextId(table);
          const row = { id };
          cols.forEach((col, i) => {
            let val = vals[i] != null ? vals[i] : '';
            // 尝试转换数字
            if (typeof val === 'string' && /^\d+(\.\d+)?$/.test(val)) {
              val = parseFloat(val);
            }
            row[col] = val;
          });
          row.created_at = new Date().toISOString().slice(0, 19).replace('T', ' ');
          if (!tables[table]) tables[table] = [];
          tables[table].push(row);
          self._save();
          return { lastInsertRowid: id, changes: 1 };
        }

        if (updateMatch) {
          const table = updateMatch[1];
          const setClause = updateMatch[2];
          const whereClause = updateMatch[3];
          const vals = args;

          if (!tables[table]) return { changes: 0 };

          // 简单解析 SET col = ?
          const setColMatch = setClause.match(/(\w+)\s*=\s*\?/);
          const setCol = setColMatch ? setColMatch[1] : null;

          // 简单解析 WHERE id = ?
          const whereIdMatch = whereClause.match(/id\s*=\s*\?/);

          if (setCol && whereIdMatch && vals.length >= 2) {
            const id = vals[1];      // WHERE id = ? — second param
            const value = vals[0];   // SET col = ? — first param
            const row = tables[table].find(r => r.id == id);
            if (row) {
              row[setCol] = value;
              self._save();
              return { changes: 1 };
            }
          }

          return { changes: 0 };
        }

        return { lastInsertRowid: 0, changes: 0 };
      }
    };
  },

  _applyWhere(rows, whereClause) {
    // 处理 WHERE 条件
    // 支持: col = 'value', col = value, col = 1
    // 去除尾部的 ORDER BY / LIMIT 等
    const cleanClause = whereClause.replace(/\s+ORDER\s+BY\s+.+$/i, '').replace(/\s+LIMIT\s+.+$/i, '').trim();
    const eqMatch = cleanClause.match(/(\w+)\s*=\s*['"]?([^'"]+)['"]?/);
    if (eqMatch) {
      const col = eqMatch[1];
      let val = eqMatch[2];
      if (/^\d+$/.test(val)) val = parseInt(val);
      return rows.filter(r => r[col] == val || r[col] === val);
    }
    return rows;
  },

  _save() {
    fs.writeFileSync(DB_PATH, JSON.stringify(tables, null, 2), 'utf-8');
  }
};

// 加载数据
load();

// 暴露 RANDOM 函数模拟
db.getRandom = function(table) {
  const rows = tables[table] || [];
  if (rows.length === 0) return null;
  return rows[Math.floor(Math.random() * rows.length)];
};

// 暴露 getTable 和 save 供 auth 等路由直接操作
db._getTable = function(table) {
  if (!tables[table]) tables[table] = [];
  return tables[table];
};

db._save = function() {
  fs.writeFileSync(DB_PATH, JSON.stringify(tables, null, 2), 'utf-8');
};

module.exports = db;
