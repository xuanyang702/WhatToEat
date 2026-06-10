import { getOrderDetail } from "../../../services/order";
import { globalStore } from "../../../store/index";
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
    order: null as OrderRecord | null,
    statusText: "",
  },

  onLoad(query: Record<string, string>) {
    const orderId = query.id || globalStore.activeOrderId;
    if (!orderId) {
      toast("订单不存在");
      return;
    }
    this.loadOrder(orderId);
  },

  async loadOrder(orderId: string) {
    this.setData({ loading: true });
    try {
      const result = await getOrderDetail(orderId);
      globalStore.updateOrder(result.order);
      this.setData({
        order: result.order,
        statusText: statusTextMap[result.order.status],
      });
    } catch (error) {
      console.error("load order detail failed", error);
      toast((error as Error).message || "加载失败");
    } finally {
      this.setData({ loading: false });
    }
  },

  handleBack() {
    wx.navigateBack({ delta: 1, fail: () => wx.switchTab({ url: "/pages/user/cart/index" }) });
  },
});
