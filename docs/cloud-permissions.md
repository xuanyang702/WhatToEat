# 云数据库权限建议

建议在微信云开发控制台中，把写操作尽量收敛到云函数，前端页面只保留必要读取权限。下面是适合当前“家庭小饭桌”版本的建议策略。

## 推荐原则

- `users`：允许登录用户读取自己的用户信息；写入只走云函数
- `dining_tables`：前端不直接写；创建、查询口令、成员校验都走云函数
- `table_members`：前端不直接写；加入餐桌走云函数
- `categories`：前端可读；写操作仅管理员在控制台维护，或后续单独做管理入口
- `dishes`：前端可读；写操作仅走云函数，由云函数校验 `keeper_id === OPENID`
- `orders`：前端不直接写；下单和改状态都走云函数
- `order_items`：前端不直接写；仅通过云函数随订单创建

## 最稳妥的控制台配置

如果你现在先以“能稳定跑通”为目标，推荐直接这样设：

- `categories` / `dishes`：所有用户可读，仅管理员可写
- 其余集合：仅创建者可读写，复杂跨角色访问全部通过云函数处理

## 逐集合建议

### users
- 读：仅登录用户读取自己文档，或通过云函数聚合返回
- 写：仅云函数 `authSyncProfile` / `chooseRole`

### dining_tables
- 读：不要直接向前端开放全表查询，避免口令和餐桌被随意枚举
- 写：仅云函数 `createDiningTable`

### table_members
- 读：不要直接开放
- 写：仅云函数 `joinDiningTable`

### categories
- 读：允许所有登录用户读取
- 写：先仅在控制台维护

### dishes
- 读：允许所有登录用户读取
- 写：仅云函数 `saveDish` / `updateDishStock` / `toggleDishStatus`

### orders / order_items
- 读：建议前端不直接查集合，统一通过云函数 `ordersList` / `orderDetail`
- 写：仅云函数 `submitOrder` / `updateOrderStatus`

## 上线前检查

- 确认任何涉及库存、角色、小饭桌成员关系的写操作都不从前端直写数据库
- 确认 `orders`、`order_items`、`table_members` 没有开放“所有用户可写”
- 确认如果要开放 `dishes` 直读，字段里没有敏感内容
