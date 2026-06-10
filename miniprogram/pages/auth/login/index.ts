import { syncWechatProfile } from "../../../services/auth";
import { globalStore } from "../../../store/index";
import { toast } from "../../../utils/toast";

function hasSyncedWechatProfile() {
  return !!globalStore.userProfile && (!!globalStore.userProfile.avatarUrl || globalStore.userProfile.nickname !== "微信用户");
}

Page({
  data: {
    loading: false,
  },

  async onShow() {
    await globalStore.initAppData();
    if (globalStore.role === "keeper" || globalStore.role === "pig") {
      wx.switchTab({ url: "/pages/user/home/index" });
      return;
    }
    if (globalStore.role === "none" && hasSyncedWechatProfile()) {
      wx.reLaunch({ url: "/pages/role/select/index" });
    }
  },

  async handleWechatLogin() {
    if (this.data.loading) return;
    this.setData({ loading: true });
    try {
      const profile = await wx.getUserProfile({ desc: "用于创建家庭小饭桌身份资料" });
      const result = await syncWechatProfile({
        nickname: profile.userInfo.nickName,
        avatarUrl: profile.userInfo.avatarUrl,
      });
      globalStore.setUserProfile(result.user);
      await globalStore.initAppData();
      if (result.user.role === "none") {
        wx.reLaunch({ url: "/pages/role/select/index" });
        return;
      }
      wx.switchTab({ url: "/pages/user/home/index" });
    } catch (error) {
      const message = (error as WechatMiniprogram.GeneralCallbackResult)?.errMsg || (error as Error).message;
      if (message && message.includes("cancel")) {
        toast("你取消了授权");
      } else {
        console.error("wechat login failed", error);
        toast(message || "登录失败，请稍后再试");
      }
    } finally {
      this.setData({ loading: false });
    }
  },
});
