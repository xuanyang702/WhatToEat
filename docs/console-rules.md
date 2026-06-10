# 控制台可直接使用的权限规则

下面这版规则以“先安全跑通”为目标：

- 小程序前端不直接读写数据库集合
- 所有数据库访问都走云函数 `familyTableService`
- 因此数据库集合统一可先收紧为“前端不可直接读写”

如果你在云开发控制台使用的是“自定义安全规则”输入框，可直接为每个集合填写同一份内容：

```json
{
  "read": false,
  "write": false
}
```

请把上面这段分别粘贴到以下集合：

- `users`
- `dining_tables`
- `table_members`
- `categories`
- `dishes`
- `orders`
- `order_items`

## 为什么这样也能跑

当前项目里：

- 页面不直接调用 `wx.cloud.database()` 读写这些集合
- 页面统一通过 `wx.cloud.callFunction({ name: "familyTableService" })` 访问数据
- 云函数使用服务端权限访问数据库，不受前端集合读写规则限制

所以这套规则既安全，也不会挡住当前主流程。

## 云存储规则

当前饲养员新增菜品时，图片是前端通过 `wx.cloud.uploadFile` 直传云存储的。
如果你发现图片上传被拒绝，可先把云存储权限配置成下面这版用于联调：

```json
{
  "read": true,
  "write": "auth != null"
}
```

含义：

- 所有人可读取菜品图片
- 已登录小程序用户可上传图片

## 后续再收紧的方向

如果后续你要把安全性再往上提一层，可以做两件事：

1. 把图片上传也改成云函数中转或按路径细分权限
2. 若未来要让前端直读 `categories` / `dishes`，再单独放开这两个集合的 `read`
