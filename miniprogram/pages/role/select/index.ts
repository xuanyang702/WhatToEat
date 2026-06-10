import { chooseRole } from "../../../services/profile";
import { globalStore } from "../../../store/index";
import { toast } from "../../../utils/toast";

function redirectByRole(role: "keeper" | "pig") {
  const url = "/pages/user/home/index";
  wx.switchTab({
    url,
    fail: (error) => {
      console.error("redirect after chooseRole failed", error);
      wx.reLaunch({ url });
    },
  });
}

Page({
  data: {
    loading: false,
    loadingRole: "",
  },

  async onShow() {
    if (!globalStore.userProfile) {
      await globalStore.initAppData();
    }
    if (!globalStore.userProfile) {
      wx.reLaunch({ url: "/pages/auth/login/index" });
      return;
    }
    if (globalStore.role === "keeper" || globalStore.roleIntent === "keeper") {
      redirectByRole("keeper");
      return;
    }
    if (globalStore.role === "pig" || globalStore.roleIntent === "pig") {
      redirectByRole("pig");
    }
  },

  async handleChooseRole(event: WechatMiniprogram.BaseEvent) {
    const { role } = event.currentTarget.dataset as { role: "keeper" | "pig" };
    if (!role || this.data.loading) return;
    this.setData({ loading: true, loadingRole: role });
    globalStore.setRoleIntent(role);
    try {
      const result = await chooseRole(role);
      globalStore.setUserProfile(result.user);
      globalStore.initAppData();
      redirectByRole(role);
    } catch (error) {
      globalStore.setRoleIntent("");
      console.error("choose role failed", error);
      toast((error as Error).message || "选择身份失败");
    } finally {
      this.setData({ loading: false, loadingRole: "" });
    }
  },
});
