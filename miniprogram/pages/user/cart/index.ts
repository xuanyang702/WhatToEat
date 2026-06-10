import { createStoreBindings } from "mobx-miniprogram-bindings";
import { fetchOrders, updateOrderStatus } from "../../../services/order";
import { globalStore } from "../../../store/index";
import { applyTabBar } from "../../../utils/tabBar";
import { toast } from "../../../utils/toast";
import type { OrderRecord, OrderStatus } from "../../../types/entities";

const statusTextMap: Record<OrderStatus, string> = {
  pending: "待处理",
  accepted: "已接单",
  cooking: "制作中",
  done: "已完成",
  rejected: "已拒绝",
};

Page({
  data: {
    loading: true,
    orders: [] as Array<OrderRecord & { statusText: string; createdText: string }>,
    actionLoading: false,
    rejectTargetId: "",
    rejectPopup: false,
  },

  storeBindings: null as WechatMiniprogram.Component.TrivialInstance | null,

  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store: globalStore,
      fields: ["userProfile"],
      actions: ["setOrders", "updateOrder", "setActiveOrder"],
    });
  },

  onUnload() {
    this.storeBindings?.destroyStoreBindings?.();
  },

  async onShow() {
    await globalStore.initAppData();
    applyTabBar(globalStore.role);
    if (globalStore.role === "guest") {
      wx.reLaunch({ url: "/pages/auth/login/index" });
      return;
    }
    await this.loadOrders();
  },

  async onPullDownRefresh() {
    await this.loadOrders();
    wx.stopPullDownRefresh();
  },

  async loadOrders() {
    this.setData({ loading: true });
    try {
      const result = await fetchOrders();
      globalStore.setOrders(result.orders);
      this.setData({
        orders: result.orders.map((order) => ({
          ...order,
          statusText: statusTextMap[order.status],
          createdText: (order.created_at || "").replace("T", " ").slice(0, 16),
        })),
      });
    } catch (error) {
      console.error("load orders failed", error);
      toast((error as Error).message || "加载订单失败");
    } finally {
      this.setData({ loading: false });
    }
  },

  handleViewDetail(event: WechatMiniprogram.BaseEvent) {
    const { id } = event.currentTarget.dataset as { id: string };
    globalStore.setActiveOrder(id);
    wx.navigateTo({ url: `/pages/order/detail/index?id=${id}` });
  },

  async applyStatus(orderId: string, status: OrderStatus) {
    if (this.data.actionLoading) return;
    this.setData({ actionLoading: true });
    try {
      const result = await updateOrderStatus({ orderId, status });
      globalStore.updateOrder(result.order);
      toast("状态已更新");
      await this.loadOrders();
    } catch (error) {
      console.error("update status failed", error);
      toast((error as Error).message || "操作失败");
    } finally {
      this.setData({ actionLoading: false, rejectPopup: false, rejectTargetId: "" });
    }
  },

  handleAccept(event: WechatMiniprogram.BaseEvent) {
    const { id } = event.currentTarget.dataset as { id: string };
    this.applyStatus(id, "accepted");
  },

  handleCooking(event: WechatMiniprogram.BaseEvent) {
    const { id } = event.currentTarget.dataset as { id: string };
    this.applyStatus(id, "cooking");
  },

  handleDone(event: WechatMiniprogram.BaseEvent) {
    const { id } = event.currentTarget.dataset as { id: string };
    this.applyStatus(id, "done");
  },

  handleReject(event: WechatMiniprogram.BaseEvent) {
    const { id } = event.currentTarget.dataset as { id: string };
    this.applyStatus(id, "rejected");
  },
});
