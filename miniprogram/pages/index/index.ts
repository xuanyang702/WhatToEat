import { globalStore } from "../../store/index";

function hasSyncedWechatProfile() {
  return !!globalStore.userProfile && (!!globalStore.userProfile.avatarUrl || globalStore.userProfile.nickname !== "微信用户");
}

Page({
  data: {
    loading: true,
  },

  async onShow() {
    this.setData({ loading: true });
    await globalStore.initAppData();
    const role = globalStore.role;
    if (role === "guest") {
      wx.reLaunch({ url: "/pages/auth/login/index" });
      return;
    }
    if (role === "none") {
      wx.reLaunch({ url: hasSyncedWechatProfile() ? "/pages/role/select/index" : "/pages/auth/login/index" });
      return;
    }
    wx.switchTab({ url: "/pages/user/home/index" });
  },
});
