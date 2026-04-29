# 红色乡村微信小程序

一个面向乡村治理、红色文化传播和农产品助农销售的微信小程序项目。项目包含微信小程序前端、微信云开发云函数，以及一个用于本地调试和过渡接入的 Node.js 后端服务。

## 功能概览

- 首页聚合村镇公告、乡村特产、红色知识和四大功能入口。
- 红色传承模块展示红色遗址、红色故事、影音内容和打卡海报。
- 数字乡村模块展示村情数据、村务公开和党员联系服务。
- 乡村产业模块支持农产品浏览、农户联系、下单预订和支付演示链路。
- 便民服务模块支持社保、医保、养老、水电、政策、办事指南和报修。
- 我的页面支持游客、村民、村委三类身份的登录态和个人记录管理。
- 村委后台支持公告发布、产品审核、报修处理和产品下架。

## 技术结构

```text
.
├── app.js / app.json / app.wxss        # 小程序入口
├── pages/                              # 小程序页面
├── components/                         # 通用组件
├── utils/                              # API、会话、权限、云开发工具
├── cloudfunctions/main/                # 微信云开发云函数
├── server/                             # 本地 Node.js 后端服务
└── DEPLOY.md                           # 发布部署说明
```

## 本地运行

### 1. 小程序端

1. 使用微信开发者工具导入本项目根目录。
2. 确认 `project.config.json` 中的 `appid` 为可用的小程序 AppID。
3. 如需接入云开发，复制 `cloudbaserc.json.example` 为 `cloudbaserc.json` 并填写真实 `envId`。
4. 编译运行小程序。

### 2. 本地后端

```bash
cd server
npm install
npm run dev
```

默认本地接口地址为：

```text
http://127.0.0.1:3000/api
```

如需修改接口地址，可复制 `local.config.example.js` 为 `local.config.js` 并调整 `apiBaseUrl`。

## 云开发部署

项目已准备 `cloudfunctions/main` 云函数，生产发布建议以 CloudBase 为主数据后端。部署前需要创建以下集合：

- `users`
- `products`
- `product_reviews`
- `orders`
- `notices`
- `repair_requests`

详细上线清单见 [DEPLOY.md](DEPLOY.md)。

## 账号与角色

项目内置三类角色：

- `tourist`：游客，可浏览公开内容。
- `villager`：村民，可发布产品、提交报修、查看订单。
- `committee`：村委，可进入后台进行审核和管理。

演示验证码：

- 村民：`888888`
- 村委：`666666`

## 注意事项

- `server/.env`、`cloudbaserc.json`、`local.config.js`、`project.private.config.json` 均为本地配置，不应提交到仓库。
- 当前支付链路包含演示模式。真实上线前需要配置微信支付商户号、API 密钥、HTTPS 回调地址，并完成回调验签、订单核验、退款和对账流程。
- 生产环境需要配置 CloudBase 数据库权限规则和小程序 request 合法域名。
