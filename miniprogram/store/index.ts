import { observable, action } from "mobx-miniprogram";
import { getDefaultEnvId } from "../utils/env";
import { fetchBootstrap } from "../services/bootstrap";
import type {
  BootstrapResponse,
  CartItem,
  CategoryItem,
  DiningTable,
  Dish,
  OrderRecord,
  SessionRole,
  TableMember,
  UserProfile,
} from "../types/entities";

export const globalStore = observable({
  envId: getDefaultEnvId(),
  loading: false,
  userProfile: null as UserProfile | null,
  categories: [] as CategoryItem[],
  dishes: [] as Dish[],
  orders: [] as OrderRecord[],
  currentTable: null as DiningTable | null,
  currentMember: null as TableMember | null,
  keeperProfile: null as UserProfile | null,
  cart: [] as CartItem[],
  activeOrderId: "",
  roleIntent: "" as "" | "keeper" | "pig",

  get role(): SessionRole {
    return this.userProfile?.role || "guest";
  },

  get isKeeper() {
    return this.userProfile?.role === "keeper";
  },

  get isPig() {
    return this.userProfile?.role === "pig";
  },

  setBootstrap: action(function (payload: BootstrapResponse) {
    this.envId = payload.envId || this.envId;
    this.userProfile = payload.userProfile;
    this.categories = payload.categories || [];
    this.dishes = payload.dishes || [];
    this.orders = payload.orders || [];
    this.currentTable = payload.currentTable || null;
    this.currentMember = payload.currentMember || null;
    this.keeperProfile = payload.keeperProfile || null;
  }),

  setUserProfile: action(function (user: UserProfile | null) {
    this.userProfile = user;
  }),

  setCurrentTable: action(function (table: DiningTable | null) {
    this.currentTable = table;
  }),

  setCurrentMember: action(function (member: TableMember | null) {
    this.currentMember = member;
  }),

  setKeeperProfile: action(function (profile: UserProfile | null) {
    this.keeperProfile = profile;
  }),

  setCategories: action(function (categories: CategoryItem[]) {
    this.categories = categories;
  }),

  setDishes: action(function (dishes: Dish[]) {
    this.dishes = dishes;
  }),

  upsertDish: action(function (dish: Dish) {
    const index = this.dishes.findIndex((item) => item._id === dish._id);
    if (index >= 0) {
      this.dishes[index] = dish;
      return;
    }
    this.dishes.unshift(dish);
  }),

  setOrders: action(function (orders: OrderRecord[]) {
    this.orders = orders;
  }),

  updateOrder: action(function (order: OrderRecord) {
    const index = this.orders.findIndex((item) => item._id === order._id);
    if (index >= 0) {
      this.orders[index] = order;
      return;
    }
    this.orders.unshift(order);
  }),

  setCart: action(function (cart: CartItem[]) {
    this.cart = cart;
  }),

  setActiveOrder: action(function (orderId: string) {
    this.activeOrderId = orderId;
  }),

  setRoleIntent: action(function (role: "" | "keeper" | "pig") {
    this.roleIntent = role;
  }),

  resetSession: action(function () {
    this.userProfile = null;
    this.categories = [];
    this.dishes = [];
    this.orders = [];
    this.currentTable = null;
    this.currentMember = null;
    this.keeperProfile = null;
    this.cart = [];
    this.activeOrderId = "";
    this.roleIntent = "";
  }),

  initAppData: action(async function () {
    if (this.loading) return;
    this.loading = true;
    try {
      const payload = await fetchBootstrap();
      this.setBootstrap(payload);
    } catch (error) {
      console.error("初始化失败", error);
    } finally {
      this.loading = false;
    }
  }),
});
