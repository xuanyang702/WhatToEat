import { createStoreBindings } from "mobx-miniprogram-bindings";
import { appConfig } from "../../../config/appConfig";
import { resetIdentity } from "../../../services/profile";
import { globalStore } from "../../../store/index";
import { applyTabBar } from "../../../utils/tabBar";
import { toast } from "../../../utils/toast";

function getTableStatus() {
  if (globalStore.isKeeper) {
    return globalStore.currentTable ? "已创建，可分享口令给家人" : "未创建，去管理小饭桌生成口令";
  }
  return globalStore.currentTable ? "已加入当前小饭桌" : "未加入，加入后才能看见对应菜单";
}

function getRoleTip() {
  if (globalStore.isKeeper) {
    return "先在菜品管理上传菜品，再去管理小饭桌创建口令。";
  }
  if (globalStore.isPig) {
    return "加入小饭桌后，就能在菜单页按分类浏览并下单。";
  }
  return "请选择你的身份开始使用。";
}

Page({
  data: {
    userProfile: globalStore.userProfile,
    currentTable: globalStore.currentTable,
    keeperProfile: globalStore.keeperProfile,
    tableStatus: "",
    roleTip: "",
  },

  storeBindings: null as WechatMiniprogram.Component.TrivialInstance | null,

  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store: globalStore,
      fields: ["userProfile", "currentTable", "keeperProfile"],
    });
  },

  onUnload() {
    this.storeBindings?.destroyStoreBindings?.();
  },

  async onShow() {
    await globalStore.initAppData();
    applyTabBar(globalStore.role);
    this.setData({
      userProfile: globalStore.userProfile,
      currentTable: globalStore.currentTable,
      keeperProfile: globalStore.keeperProfile,
      tableStatus: getTableStatus(),
      roleTip: getRoleTip(),
    });
    if (!globalStore.userProfile) {
      wx.reLaunch({ url: "/pages/auth/login/index" });
    }
  },

  handleTableAction() {
    if (globalStore.isKeeper) {
      wx.navigateTo({ url: "/pages/table/manage/index" });
      return;
    }
    if (!globalStore.currentTable) {
      wx.navigateTo({ url: "/pages/table/join/index" });
      return;
    }
    wx.showToast({ title: "你已加入当前小饭桌", icon: "none" });
  },

  handleDishManage() {
    wx.navigateTo({ url: "/pages/chef/dishes/index" });
  },

  handleSwitchRole() {
    wx.showModal({
      title: "切换身份",
      content: "将清空当前设备购物车，并退出当前身份，然后回到身份选择页重新选择。",
      success: async (res) => {
        if (!res.confirm) return;
        try {
          await resetIdentity();
          wx.removeStorageSync(appConfig.cartStorageKey);
          globalStore.resetSession();
          await globalStore.initAppData();
          applyTabBar(globalStore.role);
          toast("已退出当前身份");
          wx.reLaunch({ url: "/pages/role/select/index" });
        } catch (error) {
          console.error("switch role failed", error);
          toast((error as Error).message || "切换身份失败");
        }
      },
    });
  },
});
