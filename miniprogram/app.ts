import { globalStore } from "./store/index";
import { getDefaultEnvId } from "./utils/env";
import { applyTabBar } from "./utils/tabBar";

App({
  async onLaunch() {
    if (!wx.cloud) {
      console.error("请使用支持云开发的小程序基础库");
      return;
    }

    const envId = globalStore.envId || getDefaultEnvId();
    if (!envId) {
      console.error("未找到可用的云开发环境 ID，请检查 miniprogram/envList.js");
      return;
    }

    wx.cloud.init({
      env: envId,
      traceUser: true,
    });
    console.log("当前使用环境：", envId);

    await globalStore.initAppData();
    applyTabBar(globalStore.role);
  },

  onShow() {
    applyTabBar(globalStore.role);
  },

  globalStore,
});
