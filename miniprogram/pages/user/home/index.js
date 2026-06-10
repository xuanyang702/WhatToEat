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
const mobx_miniprogram_bindings_1 = require("mobx-miniprogram-bindings");
const appConfig_1 = require("../../../config/appConfig");
const dish_1 = require("../../../services/dish");
const order_1 = require("../../../services/order");
const index_1 = require("../../../store/index");
const tabBar_1 = require("../../../utils/tabBar");
const toast_1 = require("../../../utils/toast");
function loadCart() {
    try {
        return wx.getStorageSync(appConfig_1.appConfig.cartStorageKey) || [];
    }
    catch (error) {
        return [];
    }
}
function saveCart(items) {
    wx.setStorageSync(appConfig_1.appConfig.cartStorageKey, items);
}
Page({
    data: {
        isKeeper: false,
        categories: [{ _id: "all", name: "全部", icon: "🍽️", sort: 0, count: 0 }],
        activeCateId: "all",
        keyword: "",
        dishList: [],
        filteredList: [],
        cart: [],
        totalSweet: 0,
        note: "",
        cartExpanded: false,
        previewVisible: false,
        previewImage: "",
        loading: true,
        submitLoading: false,
        hasTable: false,
        emptyTitle: "",
        emptyDesc: "",
    },
    storeBindings: null,
    onLoad() {
        this.storeBindings = (0, mobx_miniprogram_bindings_1.createStoreBindings)(this, {
            store: index_1.globalStore,
            fields: ["userProfile", "currentTable", "keeperProfile"],
        });
    },
    onUnload() {
        var _a;
        (_a = this.storeBindings) === null || _a === void 0 ? void 0 : _a.destroyStoreBindings === null || _a.destroyStoreBindings === void 0 ? void 0 : _a.destroyStoreBindings();
    },
    onShow() {
        return __awaiter(this, void 0, void 0, function* () {
            yield index_1.globalStore.initAppData();
            (0, tabBar_1.applyTabBar)(index_1.globalStore.role);
            if (index_1.globalStore.role === "guest") {
                wx.reLaunch({ url: "/pages/auth/login/index" });
                return;
            }
            if (index_1.globalStore.role === "none") {
                wx.reLaunch({ url: "/pages/role/select/index" });
                return;
            }
            const isKeeper = index_1.globalStore.isKeeper;
            this.setData({
                isKeeper,
                hasTable: !!index_1.globalStore.currentTable,
            });
            yield this.loadDishes(isKeeper ? "keeper" : "pig", true);
            if (isKeeper) {
                this.syncCartState([]);
                return;
            }
            this.restoreCart();
        });
    },
    onPullDownRefresh() {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.loadDishes(index_1.globalStore.isKeeper ? "keeper" : "pig", true);
            if (index_1.globalStore.isKeeper) {
                this.syncCartState([]);
            }
            else {
                this.restoreCart();
            }
            wx.stopPullDownRefresh();
        });
    },
    loadDishes(role, silent = false) {
        return __awaiter(this, void 0, void 0, function* () {
            const shouldShowLoading = !silent || this.data.dishList.length === 0;
            if (shouldShowLoading) {
                this.setData({ loading: true, hasTable: !!index_1.globalStore.currentTable });
            }
            else {
                this.setData({ hasTable: !!index_1.globalStore.currentTable });
            }
            try {
                const result = yield (0, dish_1.fetchDishes)(role);
                index_1.globalStore.setCategories(result.categories);
                index_1.globalStore.setDishes(result.dishes);
                const categoryCountMap = new Map();
                result.dishes.forEach((dish) => {
                    categoryCountMap.set(dish.cate_id, (categoryCountMap.get(dish.cate_id) || 0) + 1);
                });
                const categories = [
                    { _id: "all", name: "全部", icon: "🍽️", sort: 0, count: result.dishes.length },
                    ...result.categories.map((item) => (Object.assign(Object.assign({}, item), { count: categoryCountMap.get(item._id) || 0 }))),
                ];
                this.setData({ categories, dishList: result.dishes });
                this.applyFilter(this.data.activeCateId || "all", this.data.keyword || "", result.dishes);
                this.syncEmptyState(role, result.dishes.length);
            }
            catch (error) {
                console.error("load dishes failed", error);
                (0, toast_1.toast)(error.message || "加载菜品失败");
                this.syncEmptyState(role, 0);
            }
            finally {
                if (shouldShowLoading) {
                    this.setData({ loading: false, hasTable: !!index_1.globalStore.currentTable });
                }
                else {
                    this.setData({ hasTable: !!index_1.globalStore.currentTable });
                }
            }
        });
    },
    syncEmptyState(role, dishCount) {
        if (role === "keeper") {
            if (!index_1.globalStore.currentTable) {
                this.setData({
                    emptyTitle: dishCount > 0 ? "先绑定小饭桌，再分享给家人" : "先上传第一道菜，再去绑定小饭桌",
                    emptyDesc: dishCount > 0
                        ? "你已经有菜单内容了，去“我的”里管理小饭桌，创建口令后别人才能看到这些菜品。"
                        : "菜品可以提前上传和预览；创建小饭桌并分享口令后，加入这张桌的人才能看到。",
                });
                return;
            }
            if (!dishCount) {
                this.setData({
                    emptyTitle: "你的菜单还是空的",
                    emptyDesc: "去“我的 -> 菜品管理”上传菜品，首页会按照分类展示给你预览。",
                });
                return;
            }
            this.setData({ emptyTitle: "", emptyDesc: "" });
            return;
        }
        if (!index_1.globalStore.currentTable) {
            this.setData({
                emptyTitle: "先加入一张小饭桌",
                emptyDesc: "加入后，底部菜单页就会展示这张桌的分类和菜品。",
            });
            return;
        }
        if (!dishCount) {
            this.setData({
                emptyTitle: "这张餐桌还没有可点菜品",
                emptyDesc: "等饲养员上传菜品并上架后，这里会按分类展示。",
            });
            return;
        }
        this.setData({ emptyTitle: "", emptyDesc: "" });
    },
    restoreCart() {
        const cart = loadCart();
        const legal = cart.filter((item) => this.data.dishList.some((dish) => dish._id === item.dish_id));
        index_1.globalStore.setCart(legal);
        saveCart(legal);
        this.syncCartState(legal);
    },
    syncCartState(cart) {
        const dishMap = new Map(this.data.dishList.map((dish) => [dish._id, dish]));
        const next = cart.map((item) => (Object.assign(Object.assign({}, item), { selected: !!dishMap.get(item.dish_id) })));
        const totalSweet = next.reduce((sum, item) => sum + item.quantity * item.sweet_value, 0);
        this.setData({ cart: next, totalSweet, cartExpanded: cart.length > 0 ? this.data.cartExpanded : false });
        index_1.globalStore.setCart(cart);
    },
    applyFilter(cateId, keyword, sourceList) {
        const targetList = sourceList || this.data.dishList;
        const normalizedKeyword = (keyword || "").trim().toLowerCase();
        const filtered = targetList.filter((item) => {
            const matchCategory = cateId === "all" ? true : item.cate_id === cateId;
            const matchKeyword = !normalizedKeyword
                ? true
                : [item.name, item.description, item.taste, item.categoryName]
                    .filter(Boolean)
                    .some((field) => `${field}`.toLowerCase().includes(normalizedKeyword));
            return matchCategory && matchKeyword;
        });
        this.setData({ activeCateId: cateId, keyword, filteredList: filtered });
    },
    handleCategoryTap(event) {
        const { id } = event.currentTarget.dataset;
        this.applyFilter(id || "all", this.data.keyword || "");
    },
    handleSearchInput(event) {
        const keyword = event.detail.value || "";
        this.applyFilter(this.data.activeCateId || "all", keyword);
    },
    handleClearSearch() {
        this.applyFilter(this.data.activeCateId || "all", "");
    },
    handleNoteInput(event) {
        this.setData({ note: event.detail.value || "" });
    },
    handleAddDish(event) {
        if (this.data.isKeeper || !index_1.globalStore.currentTable)
            return;
        const { id } = event.currentTarget.dataset;
        const dish = this.data.dishList.find((item) => item._id === id);
        if (!dish)
            return;
        if (dish.stock <= 0) {
            (0, toast_1.toast)("这道菜暂时售罄");
            return;
        }
        const cart = [...loadCart()];
        const index = cart.findIndex((item) => item.dish_id === id);
        if (index >= 0) {
            const nextQty = cart[index].quantity + 1;
            if (nextQty > dish.stock) {
                (0, toast_1.toast)("库存不足啦");
                return;
            }
            cart[index].quantity = nextQty;
        }
        else {
            cart.push({
                dish_id: dish._id,
                name: dish.name,
                quantity: 1,
                sweet_value: dish.sweet_value,
                image_url: dish.image_url,
                item_note: "",
            });
        }
        saveCart(cart);
        this.syncCartState(cart);
        this.setData({ cartExpanded: true });
    },
    handleStepCart(event) {
        const { id, delta } = event.currentTarget.dataset;
        const cart = [...loadCart()];
        const index = cart.findIndex((item) => item.dish_id === id);
        if (index < 0)
            return;
        const dish = this.data.dishList.find((item) => item._id === id);
        if (!dish)
            return;
        const nextQty = cart[index].quantity + Number(delta || 0);
        if (nextQty <= 0) {
            cart.splice(index, 1);
        }
        else {
            if (nextQty > dish.stock) {
                (0, toast_1.toast)("库存不足啦");
                return;
            }
            cart[index].quantity = nextQty;
        }
        saveCart(cart);
        this.syncCartState(cart);
    },
    handleItemNote(event) {
        const { id } = event.currentTarget.dataset;
        const cart = [...loadCart()];
        const index = cart.findIndex((item) => item.dish_id === id);
        if (index < 0)
            return;
        cart[index].item_note = event.detail.value || "";
        saveCart(cart);
        this.syncCartState(cart);
    },
    handleSubmitOrder() {
        return __awaiter(this, void 0, void 0, function* () {
            if (!index_1.globalStore.currentTable) {
                (0, toast_1.toast)("请先加入小饭桌");
                return;
            }
            const cart = loadCart();
            if (!cart.length) {
                (0, toast_1.toast)("请先加入菜品");
                return;
            }
            if (this.data.submitLoading)
                return;
            this.setData({ submitLoading: true });
            try {
                const result = yield (0, order_1.submitOrder)({
                    items: cart.map((item) => ({
                        dish_id: item.dish_id,
                        quantity: item.quantity,
                        item_note: item.item_note || "",
                    })),
                    note: this.data.note,
                });
                index_1.globalStore.updateOrder(result.order);
                saveCart([]);
                this.syncCartState([]);
                this.setData({ note: "" });
                (0, toast_1.toast)("订单已提交");
                wx.switchTab({ url: "/pages/user/cart/index" });
            }
            catch (error) {
                console.error("submit order failed", error);
                (0, toast_1.toast)(error.message || "提交失败");
            }
            finally {
                this.setData({ submitLoading: false });
            }
        });
    },
    handleGoKeeperManage() {
        wx.navigateTo({ url: "/pages/chef/dishes/index" });
    },
    handleGoTableManage() {
        wx.navigateTo({ url: "/pages/table/manage/index" });
    },
    handleGoJoinTable() {
        wx.navigateTo({ url: "/pages/table/join/index" });
    },
    handleToggleCart() {
        if (!this.data.cart.length)
            return;
        this.setData({ cartExpanded: !this.data.cartExpanded });
    },
    handlePreviewImage(event) {
        const { src } = event.currentTarget.dataset;
        if (!src)
            return;
        this.setData({ previewVisible: true, previewImage: src });
    },
    handleClosePreview() {
        this.setData({ previewVisible: false, previewImage: "" });
    },
    noop() { },
});
