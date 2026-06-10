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
const order_1 = require("../../../services/order");
const index_1 = require("../../../store/index");
const tabBar_1 = require("../../../utils/tabBar");
const toast_1 = require("../../../utils/toast");
const statusTextMap = {
    pending: "待处理",
    accepted: "已接单",
    cooking: "制作中",
    done: "已完成",
    rejected: "已拒绝",
};
Page({
    data: {
        loading: true,
        orders: [],
        actionLoading: false,
        rejectTargetId: "",
        rejectPopup: false,
    },
    storeBindings: null,
    onLoad() {
        this.storeBindings = (0, mobx_miniprogram_bindings_1.createStoreBindings)(this, {
            store: index_1.globalStore,
            fields: ["userProfile"],
            actions: ["setOrders", "updateOrder", "setActiveOrder"],
        });
    },
    onUnload() {
        var _a, _b;
        (_b = (_a = this.storeBindings) === null || _a === void 0 ? void 0 : _a.destroyStoreBindings) === null || _b === void 0 ? void 0 : _b.call(_a);
    },
    onShow() {
        return __awaiter(this, void 0, void 0, function* () {
            yield index_1.globalStore.initAppData();
            (0, tabBar_1.applyTabBar)(index_1.globalStore.role);
            if (index_1.globalStore.role === "guest") {
                wx.reLaunch({ url: "/pages/auth/login/index" });
                return;
            }
            yield this.loadOrders();
        });
    },
    onPullDownRefresh() {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.loadOrders();
            wx.stopPullDownRefresh();
        });
    },
    loadOrders() {
        return __awaiter(this, void 0, void 0, function* () {
            this.setData({ loading: true });
            try {
                const result = yield (0, order_1.fetchOrders)();
                index_1.globalStore.setOrders(result.orders);
                this.setData({
                    orders: result.orders.map((order) => (Object.assign(Object.assign({}, order), { statusText: statusTextMap[order.status], createdText: (order.created_at || "").replace("T", " ").slice(0, 16) }))),
                });
            }
            catch (error) {
                console.error("load orders failed", error);
                (0, toast_1.toast)(error.message || "加载订单失败");
            }
            finally {
                this.setData({ loading: false });
            }
        });
    },
    handleViewDetail(event) {
        const { id } = event.currentTarget.dataset;
        index_1.globalStore.setActiveOrder(id);
        wx.navigateTo({ url: `/pages/order/detail/index?id=${id}` });
    },
    applyStatus(orderId, status) {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.data.actionLoading)
                return;
            this.setData({ actionLoading: true });
            try {
                const result = yield (0, order_1.updateOrderStatus)({ orderId, status });
                index_1.globalStore.updateOrder(result.order);
                (0, toast_1.toast)("状态已更新");
                yield this.loadOrders();
            }
            catch (error) {
                console.error("update status failed", error);
                (0, toast_1.toast)(error.message || "操作失败");
            }
            finally {
                this.setData({ actionLoading: false, rejectPopup: false, rejectTargetId: "" });
            }
        });
    },
    handleAccept(event) {
        const { id } = event.currentTarget.dataset;
        this.applyStatus(id, "accepted");
    },
    handleCooking(event) {
        const { id } = event.currentTarget.dataset;
        this.applyStatus(id, "cooking");
    },
    handleDone(event) {
        const { id } = event.currentTarget.dataset;
        this.applyStatus(id, "done");
    },
    handleReject(event) {
        const { id } = event.currentTarget.dataset;
        this.applyStatus(id, "rejected");
    },
});
