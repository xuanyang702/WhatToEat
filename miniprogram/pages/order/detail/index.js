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
const order_1 = require("../../../services/order");
const index_1 = require("../../../store/index");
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
        order: null,
        statusText: "",
    },
    onLoad(query) {
        const orderId = query.id || index_1.globalStore.activeOrderId;
        if (!orderId) {
            (0, toast_1.toast)("订单不存在");
            return;
        }
        this.loadOrder(orderId);
    },
    loadOrder(orderId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.setData({ loading: true });
            try {
                const result = yield (0, order_1.getOrderDetail)(orderId);
                index_1.globalStore.updateOrder(result.order);
                this.setData({
                    order: result.order,
                    statusText: statusTextMap[result.order.status],
                });
            }
            catch (error) {
                console.error("load order detail failed", error);
                (0, toast_1.toast)(error.message || "加载失败");
            }
            finally {
                this.setData({ loading: false });
            }
        });
    },
    handleBack() {
        wx.navigateBack({ delta: 1, fail: () => wx.switchTab({ url: "/pages/user/cart/index" }) });
    },
});
