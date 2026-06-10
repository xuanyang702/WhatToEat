# 云开发联调清单

## 1. 基础配置

- 在 `miniprogram/envList.js` 填入真实环境 ID
- 微信开发者工具中打开“云开发”并确认环境一致
- 在开发者工具中执行“工具 -> 构建 npm”
- 上传部署 `cloudfunctions/familyTableService`

## 2. 创建集合

- `users`
- `dining_tables`
- `table_members`
- `categories`
- `dishes`
- `orders`
- `order_items`

## 3. 推荐索引

- `users`: `_openid`
- `dining_tables`: `keeper_id`, `join_code`
- `table_members`: `pig_id`, `table_id`
- `dishes`: `keeper_id + is_active`, `cate_id`
- `orders`: `keeper_id + status`, `_openid + status`, `table_id + created_at`
- `order_items`: `order_id`

## 4. 首次联调顺序

1. 微信授权登录
2. 选择“成为饲养员”
3. 创建小饭桌并复制口令
4. 再用另一个微信号进入，选择“加入成为猪猪”
5. 输入口令加入餐桌
6. 饲养员新增菜品并上传图片
7. 猪猪加入购物车并提交订单
8. 饲养员更新订单状态为“接单 / 制作中 / 已完成”

## 5. 常见问题

- 看不到菜单：通常是猪猪还没加入小饭桌，或菜品还没上架
- 下单失败：通常是库存不足，或 `orders` / `order_items` / `dishes` 权限没配好
- 图片上传失败：确认云存储已启用，并且小程序有相册/相机权限
- 云函数报错：先看微信开发者工具“云开发 -> 云函数日志”
