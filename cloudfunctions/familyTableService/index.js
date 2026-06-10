const cloud = require("wx-server-sdk");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const _ = db.command;
const FUNCTION_VERSION = "familyTableService@2026-03-12-user-openid-field-fix-v2";

const DEFAULT_CATEGORIES = [
  { _id: "cate_stirfry", name: "炒菜", icon: "🍳", sort: 1 },
  { _id: "cate_soup", name: "汤羹", icon: "🥣", sort: 2 },
  { _id: "cate_staple", name: "主食", icon: "🍚", sort: 3 },
  { _id: "cate_snack", name: "小食", icon: "🥟", sort: 4 },
  { _id: "cate_drink", name: "饮品", icon: "🧃", sort: 5 },
];

function ok(data = {}) {
  return { code: 200, data };
}

function fail(message, code = 500) {
  return { code, message };
}

function getRuntimeContext(context) {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID || context.OPENID;
  const envId = wxContext.ENV || context.ENV || process.env.TCB_ENV || "";
  console.log("familyTableService runtime", {
    version: FUNCTION_VERSION,
    hasWxOpenId: !!wxContext.OPENID,
    hasContextOpenId: !!context.OPENID,
    envId,
    action: context && context.action,
  });
  if (!openid) {
    throw new Error("未获取到用户身份，请确认当前小程序已绑定云开发环境后重试");
  }
  return { openid, envId };
}

function normalizeDate(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object" && typeof value.toDate === "function") {
    return value.toDate().toISOString();
  }
  return `${value}`;
}

function pickUserRecord(users) {
  if (!Array.isArray(users) || !users.length) return null;
  const withRole = users.find((item) => item && item.role && item.role !== "none");
  return withRole || users[0];
}

async function listUsersByOpenId(openid) {
  if (!openid) return [];
  const userRes = await db.collection("users").where({ openid }).get();
  return userRes.data || [];
}

async function ensureUser(openid) {
  const users = await listUsersByOpenId(openid);
  const currentUser = pickUserRecord(users);
  if (currentUser) {
    return formatUser(currentUser);
  }
  const newUser = {
    openid,
    nickname: "微信用户",
    avatarUrl: "",
    role: "none",
    createdAt: db.serverDate(),
  };
  const addRes = await db.collection("users").add({ data: newUser });
  const created = await db.collection("users").doc(addRes._id).get();
  return formatUser(created.data);
}

function formatUser(user) {
  if (!user) return null;
  return {
    _id: user._id,
    _openid: user.openid || user._openid || "",
    nickname: user.nickname || "微信用户",
    avatarUrl: user.avatarUrl || "",
    role: user.role || "none",
    createdAt: normalizeDate(user.createdAt),
  };
}

async function getUserByOpenId(openid) {
  if (!openid) return null;
  const users = await listUsersByOpenId(openid);
  return formatUser(pickUserRecord(users));
}

async function getCategories() {
  const res = await db.collection("categories").orderBy("sort", "asc").get();
  if (!res.data.length) {
    return DEFAULT_CATEGORIES;
  }
  return res.data.map((item) => ({
    _id: item._id,
    name: item.name,
    icon: item.icon || "🍽️",
    sort: item.sort || 0,
  }));
}

async function getKeeperTable(keeperId) {
  const res = await db.collection("dining_tables").where({ keeper_id: keeperId }).limit(1).get();
  if (!res.data.length) return null;
  const item = res.data[0];
  return {
    _id: item._id,
    keeper_id: item.keeper_id,
    join_code: item.join_code,
    max_members: item.max_members,
    created_at: normalizeDate(item.created_at),
  };
}

async function getPigMember(openid) {
  const res = await db.collection("table_members").where({ pig_id: openid }).limit(1).get();
  if (!res.data.length) return null;
  const item = res.data[0];
  return {
    _id: item._id,
    table_id: item.table_id,
    pig_id: item.pig_id,
    joined_at: normalizeDate(item.joined_at),
  };
}

async function getTableById(tableId) {
  if (!tableId) return null;
  const res = await db.collection("dining_tables").doc(tableId).get();
  const item = res.data;
  if (!item) return null;
  return {
    _id: item._id,
    keeper_id: item.keeper_id,
    join_code: item.join_code,
    max_members: item.max_members,
    created_at: normalizeDate(item.created_at),
  };
}

async function buildDishList(keeperId, categories) {
  if (!keeperId) return [];
  const categoryMap = new Map(categories.map((item) => [item._id, item.name]));
  const res = await db.collection("dishes").where({ keeper_id: keeperId }).orderBy("created_at", "desc").get();
  return res.data.map((item) => ({
    _id: item._id,
    cate_id: item.cate_id,
    keeper_id: item.keeper_id,
    name: item.name,
    image_url: item.image_url || "",
    description: item.description || "",
    sweet_value: Number(item.sweet_value || 0),
    taste: item.taste || "",
    stock: Number(item.stock || 0),
    is_active: !!item.is_active,
    created_at: normalizeDate(item.created_at),
    categoryName: categoryMap.get(item.cate_id) || "未分类",
  }));
}

async function buildOrderRecords(filter) {
  const orderRes = await db.collection("orders").where(filter).orderBy("created_at", "desc").get();
  const orders = orderRes.data;
  if (!orders.length) return [];
  const orderIds = orders.map((item) => item._id);
  const itemRes = await db.collection("order_items").where({ order_id: _.in(orderIds) }).get();
  const dishIds = Array.from(new Set(itemRes.data.map((item) => item.dish_id).filter(Boolean)));
  let dishMap = new Map();
  if (dishIds.length) {
    const dishesRes = await db.collection("dishes").where({ _id: _.in(dishIds) }).get();
    dishMap = new Map(
      dishesRes.data.map((item) => [item._id, { name: item.name, image_url: item.image_url || "" }])
    );
  }
  const userIds = Array.from(new Set(orders.map((item) => item._openid).filter(Boolean)));
  let userMap = new Map();
  if (userIds.length) {
    const usersRes = await db.collection("users").where({ _openid: _.in(userIds) }).get();
    userMap = new Map(usersRes.data.map((item) => [item._openid, item.nickname || "家庭成员"]));
  }
  const itemsByOrder = new Map();
  itemRes.data.forEach((item) => {
    const current = itemsByOrder.get(item.order_id) || [];
    current.push({
      _id: item._id,
      order_id: item.order_id,
      dish_id: item.dish_id,
      quantity: Number(item.quantity || 0),
      sweet_value: Number(item.sweet_value || 0),
      item_note: item.item_note || "",
      dish_name: dishMap.get(item.dish_id)?.name || "菜品",
      image_url: dishMap.get(item.dish_id)?.image_url || "",
    });
    itemsByOrder.set(item.order_id, current);
  });
  return orders.map((item) => ({
    _id: item._id,
    _openid: item._openid,
    table_id: item.table_id,
    total_sweet: Number(item.total_sweet || 0),
    status: item.status,
    note: item.note || "",
    created_at: normalizeDate(item.created_at),
    updated_at: normalizeDate(item.updated_at),
    keeper_id: item.keeper_id,
    pig_nickname: userMap.get(item._openid) || "家庭成员",
    items: itemsByOrder.get(item._id) || [],
  }));
}

async function bootstrap(_, context) {
  const { openid, envId } = getRuntimeContext(context);
  const user = await ensureUser(openid);
  const categories = await getCategories();
  let currentTable = null;
  let currentMember = null;
  let keeperProfile = null;
  let dishes = [];
  let orders = [];

  if (user.role === "keeper") {
    currentTable = await getKeeperTable(openid);
    dishes = await buildDishList(openid, categories);
    orders = await buildOrderRecords({ keeper_id: openid });
  }

  if (user.role === "pig") {
    currentMember = await getPigMember(openid);
    if (currentMember) {
      currentTable = await getTableById(currentMember.table_id);
      keeperProfile = currentTable ? await getUserByOpenId(currentTable.keeper_id) : null;
      dishes = currentTable ? (await buildDishList(currentTable.keeper_id, categories)).filter((item) => item.is_active) : [];
      orders = await buildOrderRecords({ _openid: openid });
    }
  }

  return {
    envId,
    userProfile: user,
    categories,
    currentTable,
    currentMember,
    keeperProfile,
    dishes,
    orders,
  };
}

async function authSyncProfile(params, context) {
  const { openid } = getRuntimeContext(context);
  const user = await ensureUser(openid);
  await db.collection("users").where({ openid }).update({
    data: {
      nickname: params.nickname || user.nickname,
      avatarUrl: params.avatarUrl || user.avatarUrl,
    },
  });
  const updated = await ensureUser(openid);
  return { user: updated };
}

async function chooseRole(params, context) {
  const { openid } = getRuntimeContext(context);
  const user = await ensureUser(openid);
  const role = params.role;
  if (!["keeper", "pig"].includes(role)) {
    throw new Error("身份类型不合法");
  }
  await db.collection("users").where({ openid }).update({ data: { role } });
  const updated = await ensureUser(openid);
  return { user: updated };
}

async function resetIdentity(_, context) {
  const { openid } = getRuntimeContext(context);
  await ensureUser(openid);
  await db.collection("users").where({ openid }).update({ data: { role: "none" } });
  await db.collection("table_members").where({ pig_id: openid }).remove();
  return { ok: true };
}

function generateJoinCode() {
  const source = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i += 1) {
    code += source.charAt(Math.floor(Math.random() * source.length));
  }
  return code;
}

async function createDiningTable(params, context) {
  const { openid } = getRuntimeContext(context);
  const user = await ensureUser(openid);
  if (user.role !== "keeper") {
    throw new Error("只有饲养员可以创建小饭桌");
  }
  const existing = await getKeeperTable(openid);
  if (existing) {
    return { table: existing };
  }
  let joinCode = generateJoinCode();
  for (let i = 0; i < 5; i += 1) {
    const existed = await db.collection("dining_tables").where({ join_code: joinCode }).limit(1).get();
    if (!existed.data.length) break;
    joinCode = generateJoinCode();
  }
  const addRes = await db.collection("dining_tables").add({
    data: {
      keeper_id: openid,
      join_code: joinCode,
      max_members: Number(params.max_members || 4),
      created_at: db.serverDate(),
    },
  });
  const created = await db.collection("dining_tables").doc(addRes._id).get();
  return {
    table: {
      _id: created.data._id,
      keeper_id: created.data.keeper_id,
      join_code: created.data.join_code,
      max_members: created.data.max_members,
      created_at: normalizeDate(created.data.created_at),
    },
  };
}

async function joinDiningTable(params, context) {
  const { openid } = getRuntimeContext(context);
  const user = await ensureUser(openid);
  if (user.role !== "pig") {
    throw new Error("只有猪猪可以加入小饭桌");
  }
  const joinCode = `${params.join_code || ""}`.trim().toUpperCase();
  if (!joinCode) {
    throw new Error("请输入加入口令");
  }
  const tableRes = await db.collection("dining_tables").where({ join_code: joinCode }).limit(1).get();
  if (!tableRes.data.length) {
    throw new Error("口令不存在，请确认后重试");
  }
  const table = tableRes.data[0];
  if (table.keeper_id === openid) {
    throw new Error("饲养员本人无需加入自己的餐桌");
  }
  const memberRes = await db.collection("table_members").where({ pig_id: openid }).limit(1).get();
  let memberDoc = null;
  if (memberRes.data.length) {
    memberDoc = memberRes.data[0];
    if (memberDoc.table_id !== table._id) {
      const countRes = await db.collection("table_members").where({ table_id: table._id }).count();
      if (countRes.total >= Number(table.max_members || 4)) {
        throw new Error("这张小饭桌人数已满");
      }
      await db.collection("table_members").doc(memberDoc._id).update({ data: { table_id: table._id, joined_at: db.serverDate() } });
    }
  } else {
    const countRes = await db.collection("table_members").where({ table_id: table._id }).count();
    if (countRes.total >= Number(table.max_members || 4)) {
      throw new Error("这张小饭桌人数已满");
    }
    const addRes = await db.collection("table_members").add({
      data: {
        table_id: table._id,
        pig_id: openid,
        joined_at: db.serverDate(),
      },
    });
    const created = await db.collection("table_members").doc(addRes._id).get();
    memberDoc = created.data;
  }
  const member = await getPigMember(openid);
  const keeperProfile = await getUserByOpenId(table.keeper_id);
  return {
    table: {
      _id: table._id,
      keeper_id: table.keeper_id,
      join_code: table.join_code,
      max_members: table.max_members,
      created_at: normalizeDate(table.created_at),
    },
    member,
    keeperProfile,
  };
}

async function dishesList(params, context) {
  const { openid } = getRuntimeContext(context);
  const user = await ensureUser(openid);
  const categories = await getCategories();
  let keeperId = openid;
  if (params.role === "pig") {
    const member = await getPigMember(openid);
    if (!member) {
      return { dishes: [], categories };
    }
    const table = await getTableById(member.table_id);
    keeperId = table ? table.keeper_id : "";
  }
  let dishes = await buildDishList(keeperId, categories);
  if (user.role === "pig" || params.role === "pig") {
    dishes = dishes.filter((item) => item.is_active);
  }
  return { dishes, categories };
}

async function saveDish(params, context) {
  const { openid } = getRuntimeContext(context);
  const user = await ensureUser(openid);
  if (user.role !== "keeper") {
    throw new Error("只有饲养员可以维护菜品");
  }
  const payload = {
    cate_id: params.cate_id,
    keeper_id: openid,
    name: params.name || "",
    image_url: params.image_url || "",
    description: params.description || "",
    sweet_value: Number(params.sweet_value || 0),
    taste: params.taste || "",
    stock: Number(params.stock || 0),
    is_active: !!params.is_active,
  };
  if (!payload.cate_id || !payload.name) {
    throw new Error("请填写菜品名称和分类");
  }
  if (params.dishId) {
    const existing = await db.collection("dishes").doc(params.dishId).get();
    if (!existing.data || existing.data.keeper_id !== openid) {
      throw new Error("无权修改该菜品");
    }
    await db.collection("dishes").doc(params.dishId).update({ data: payload });
    const updated = await db.collection("dishes").doc(params.dishId).get();
    return { dish: (await buildDishList(openid, await getCategories())).find((item) => item._id === updated.data._id) };
  }
  const addRes = await db.collection("dishes").add({
    data: {
      ...payload,
      created_at: db.serverDate(),
    },
  });
  const created = await db.collection("dishes").doc(addRes._id).get();
  return { dish: (await buildDishList(openid, await getCategories())).find((item) => item._id === created.data._id) };
}

async function updateDishStock(params, context) {
  const { openid } = getRuntimeContext(context);
  const dishRes = await db.collection("dishes").doc(params.dishId).get();
  if (!dishRes.data || dishRes.data.keeper_id !== openid) {
    throw new Error("无权调整库存");
  }
  await db.collection("dishes").doc(params.dishId).update({
    data: {
      stock: Number(params.stock || 0),
      sweet_value: Number(params.sweet_value || 0),
    },
  });
  return { dish: (await buildDishList(openid, await getCategories())).find((item) => item._id === params.dishId) };
}

async function toggleDishStatus(params, context) {
  const { openid } = getRuntimeContext(context);
  const dishRes = await db.collection("dishes").doc(params.dishId).get();
  if (!dishRes.data || dishRes.data.keeper_id !== openid) {
    throw new Error("无权调整上下架");
  }
  await db.collection("dishes").doc(params.dishId).update({ data: { is_active: !!params.is_active } });
  return { dish: (await buildDishList(openid, await getCategories())).find((item) => item._id === params.dishId) };
}

function createOrderId() {
  const now = new Date();
  const pad = (value) => `${value}`.padStart(2, "0");
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ORDER${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}${random}`;
}

async function submitOrder(params, context) {
  const { openid } = getRuntimeContext(context);
  const user = await ensureUser(openid);
  if (user.role !== "pig") {
    throw new Error("只有猪猪可以提交订单");
  }
  const member = await getPigMember(openid);
  if (!member) {
    throw new Error("请先加入小饭桌");
  }
  const table = await getTableById(member.table_id);
  if (!table) {
    throw new Error("小饭桌不存在");
  }
  const items = Array.isArray(params.items) ? params.items : [];
  if (!items.length) {
    throw new Error("请至少选择一道菜");
  }

  const orderId = createOrderId();
  const transaction = await db.startTransaction();
  try {
    let totalSweet = 0;
    const orderItems = [];
    for (const item of items) {
      const dishRes = await transaction.collection("dishes").doc(item.dish_id).get();
      const dish = dishRes.data;
      if (!dish || dish.keeper_id !== table.keeper_id) {
        throw new Error("存在无效菜品，请刷新后重试");
      }
      if (!dish.is_active) {
        throw new Error(`${dish.name} 已下架`);
      }
      const quantity = Number(item.quantity || 0);
      if (quantity <= 0) {
        throw new Error("下单数量不合法");
      }
      if (Number(dish.stock || 0) < quantity) {
        throw new Error(`${dish.name} 库存不足`);
      }
      await transaction.collection("dishes").doc(dish._id).update({
        data: { stock: _.inc(0 - quantity) },
      });
      totalSweet += Number(dish.sweet_value || 0) * quantity;
      orderItems.push({
        order_id: orderId,
        dish_id: dish._id,
        quantity,
        sweet_value: Number(dish.sweet_value || 0),
        item_note: item.item_note || "",
      });
    }

    await transaction.collection("orders").doc(orderId).set({
      data: {
        _openid: openid,
        table_id: table._id,
        keeper_id: table.keeper_id,
        total_sweet: totalSweet,
        status: "pending",
        note: params.note || "",
        created_at: db.serverDate(),
        updated_at: db.serverDate(),
      },
    });

    for (const orderItem of orderItems) {
      await transaction.collection("order_items").add({ data: orderItem });
    }
    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
  const orders = await buildOrderRecords({ _id: orderId });
  return { order: orders[0] };
}

async function ordersList(_, context) {
  const { openid } = getRuntimeContext(context);
  const user = await ensureUser(openid);
  if (user.role === "keeper") {
    return { orders: await buildOrderRecords({ keeper_id: openid }) };
  }
  return { orders: await buildOrderRecords({ _openid: openid }) };
}

async function orderDetail(params, context) {
  const { openid } = getRuntimeContext(context);
  const user = await ensureUser(openid);
  const orders = await buildOrderRecords({ _id: params.orderId });
  const order = orders[0];
  if (!order) {
    throw new Error("订单不存在");
  }
  if (user.role === "keeper" && order.keeper_id !== openid) {
    throw new Error("无权查看该订单");
  }
  if (user.role === "pig" && order._openid !== openid) {
    throw new Error("无权查看该订单");
  }
  return { order };
}

async function updateOrderStatus(params, context) {
  const { openid } = getRuntimeContext(context);
  const user = await ensureUser(openid);
  if (user.role !== "keeper") {
    throw new Error("只有饲养员可以更新订单状态");
  }
  const orderRes = await db.collection("orders").doc(params.orderId).get();
  const order = orderRes.data;
  if (!order || order.keeper_id !== openid) {
    throw new Error("无权操作该订单");
  }
  const nextStatus = params.status;
  const validMap = {
    pending: ["accepted", "rejected"],
    accepted: ["cooking", "rejected"],
    cooking: ["done"],
    done: [],
    rejected: [],
  };
  if (!validMap[order.status] || !validMap[order.status].includes(nextStatus)) {
    throw new Error("订单状态流转不合法");
  }
  await db.collection("orders").doc(params.orderId).update({
    data: {
      status: nextStatus,
      updated_at: db.serverDate(),
    },
  });
  const orders = await buildOrderRecords({ _id: params.orderId });
  return { order: orders[0] };
}

const actionMap = {
  bootstrap,
  authSyncProfile,
  chooseRole,
  resetIdentity,
  createDiningTable,
  joinDiningTable,
  dishesList,
  saveDish,
  updateDishStock,
  toggleDishStatus,
  submitOrder,
  ordersList,
  orderDetail,
  updateOrderStatus,
};

exports.main = async (event, context) => {
  try {
    console.log("familyTableService invoked", {
      version: FUNCTION_VERSION,
      action: event.action,
      envFromEvent: event.envId || "",
    });
    const action = event.action;
    const handler = actionMap[action];
    if (!handler) {
      return fail(`未知 action: ${action}`, 404);
    }
    const data = await handler(event, context);
    return ok({
      ...data,
      __version: FUNCTION_VERSION,
    });
  } catch (error) {
    console.error("familyTableService error", {
      version: FUNCTION_VERSION,
      message: error.message,
      stack: error.stack,
    });
    return fail(error.message || "服务异常");
  }
};
