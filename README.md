# 家庭小饭桌 · 微信小程序云开发版

“家庭小饭桌”是一款模拟家庭用餐场景的微信小程序：饲养员负责创建小饭桌、维护菜单和处理订单；猪猪通过口令加入固定餐桌，浏览今日菜单、加入购物车并提交订单。项目采用微信小程序云开发方案，无需自建服务器或数据库，适合个人开发者快速启动。

## 当前能力

- 微信授权登录：使用 `wx.getUserProfile` 同步头像昵称，自动绑定微信 `_openid`
- 身份分流：支持“成为饲养员”与“加入成为猪猪”两种身份
- 小饭桌管理：饲养员可创建专属小饭桌并分享 4 位加入口令
- 云端菜单管理：菜品、分类、库存、甜蜜值存入云数据库，图片上传至云存储
- 点餐与订单流转：猪猪本地保存购物车，提交订单后由云函数创建 `orders` 与 `order_items` 并扣减库存

## 目录结构

```text
WhatToEat/
├─ miniprogram/                  # 小程序源码（TypeScript + 原生小程序）
│  ├─ pages/                     # 登录、身份选择、餐桌、菜单、订单、个人中心页面
│  ├─ services/                  # 云函数调用封装
│  ├─ store/                     # 全局状态
│  ├─ types/                     # 业务实体与 DTO
│  └─ utils/                     # 环境、toast、tabBar 等工具
├─ cloudfunctions/
│  └─ familyTableService/            # 统一业务云函数入口（已改为家庭小饭桌逻辑）
├─ project.config.json           # 微信开发者工具项目配置
└─ README.md
```

## 云开发集合

请在微信云开发控制台中创建以下集合：

- `users`
- `dining_tables`
- `table_members`
- `categories`
- `dishes`
- `orders`
- `order_items`

推荐索引：

- `users`: `_openid`
- `dining_tables`: `keeper_id`, `join_code`
- `table_members`: `pig_id`, `table_id`
- `dishes`: `keeper_id + is_active`, `cate_id`
- `orders`: `keeper_id + status`, `_openid + status`, `table_id + created_at`
- `order_items`: `order_id`, `dish_id`

## 本地配置

1. 在 `miniprogram/envList.js` 中填入你的云开发环境 ID
2. 确保 `miniprogram/config/appConfig.ts` 中 `useCloud` 为 `true`
3. 在微信开发者工具导入项目后执行“工具 -> 构建 npm”
4. 上传 `cloudfunctions/familyTableService` 并选择“云端安装依赖”

## 开发流程

1. 首次进入小程序，完成微信授权登录
2. 选择身份：饲养员或猪猪
3. 饲养员创建小饭桌并分享口令，猪猪输入口令加入
4. 饲养员维护菜品；猪猪浏览菜单、加入购物车并提交订单
5. 饲养员在订单页完成接单、制作中、已完成或拒绝等状态流转

## 注意事项

- 购物车当前保存在本地 `storage`，不会跨设备同步
- 项目已移除旧版“情侣私厨”中的账号密码登录、伴侣绑定、收藏、聊天、订阅消息等功能
- `categories` 集合为空时，云函数会返回内置默认分类，方便快速联调
- 个人小程序不可接入真实支付，文中的“甜蜜值”仅为虚拟记分字段

祝你把家庭小饭桌尽快跑起来。

## 补充文档

- 云数据库权限建议：`docs/cloud-permissions.md`
- 云开发联调清单：`docs/cloud-checklist.md`
- 控制台可直接粘贴的权限规则：`docs/console-rules.md`
