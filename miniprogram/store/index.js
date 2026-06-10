"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalStore = void 0;
const mobx_miniprogram_1 = require("mobx-miniprogram");
const env_1 = require("../utils/env");
const bootstrap_1 = require("../services/bootstrap");
exports.globalStore = (0, mobx_miniprogram_1.observable)({
    envId: (0, env_1.getDefaultEnvId)(),
    loading: false,
    userProfile: null,
    categories: [],
    dishes: [],
    orders: [],
    currentTable: null,
    currentMember: null,
    keeperProfile: null,
    cart: [],
    activeOrderId: "",
    roleIntent: "",
    get role() {
        var _a;
        return ((_a = this.userProfile) === null || _a === void 0 ? void 0 : _a.role) || "guest";
    },
    get isKeeper() {
        var _a;
        return ((_a = this.userProfile) === null || _a === void 0 ? void 0 : _a.role) === "keeper";
    },
    get isPig() {
        var _a;
        return ((_a = this.userProfile) === null || _a === void 0 ? void 0 : _a.role) === "pig";
    },
    setBootstrap: (0, mobx_miniprogram_1.action)(function (payload) {
        this.envId = payload.envId || this.envId;
        this.userProfile = payload.userProfile;
        this.categories = payload.categories || [];
        this.dishes = payload.dishes || [];
        this.orders = payload.orders || [];
        this.currentTable = payload.currentTable || null;
        this.currentMember = payload.currentMember || null;
        this.keeperProfile = payload.keeperProfile || null;
    }),
    setUserProfile: (0, mobx_miniprogram_1.action)(function (user) {
        this.userProfile = user;
    }),
    setCurrentTable: (0, mobx_miniprogram_1.action)(function (table) {
        this.currentTable = table;
    }),
    setCurrentMember: (0, mobx_miniprogram_1.action)(function (member) {
        this.currentMember = member;
    }),
    setKeeperProfile: (0, mobx_miniprogram_1.action)(function (profile) {
        this.keeperProfile = profile;
    }),
    setCategories: (0, mobx_miniprogram_1.action)(function (categories) {
        this.categories = categories;
    }),
    setDishes: (0, mobx_miniprogram_1.action)(function (dishes) {
        this.dishes = dishes;
    }),
    upsertDish: (0, mobx_miniprogram_1.action)(function (dish) {
        const index = this.dishes.findIndex((item) => item._id === dish._id);
        if (index >= 0) {
            this.dishes[index] = dish;
            return;
        }
        this.dishes.unshift(dish);
    }),
    setOrders: (0, mobx_miniprogram_1.action)(function (orders) {
        this.orders = orders;
    }),
    updateOrder: (0, mobx_miniprogram_1.action)(function (order) {
        const index = this.orders.findIndex((item) => item._id === order._id);
        if (index >= 0) {
            this.orders[index] = order;
            return;
        }
        this.orders.unshift(order);
    }),
    setCart: (0, mobx_miniprogram_1.action)(function (cart) {
        this.cart = cart;
    }),
    setActiveOrder: (0, mobx_miniprogram_1.action)(function (orderId) {
        this.activeOrderId = orderId;
    }),
    setRoleIntent: (0, mobx_miniprogram_1.action)(function (role) {
        this.roleIntent = role;
    }),
    resetSession: (0, mobx_miniprogram_1.action)(function () {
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
    initAppData: (0, mobx_miniprogram_1.action)(function () {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.loading)
                return;
            this.loading = true;
            try {
                const payload = yield (0, bootstrap_1.fetchBootstrap)();
                this.setBootstrap(payload);
            }
            catch (error) {
                console.error("初始化失败", error);
            }
            finally {
                this.loading = false;
            }
        });
    }),
});
