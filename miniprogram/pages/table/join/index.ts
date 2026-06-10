import { joinDiningTable } from "../../../services/profile";
import { globalStore } from "../../../store/index";
import { toast } from "../../../utils/toast";

Page({
  data: {
    joinCode: "",
    loading: false,
  },

  async onShow() {
    const fallbackRole = globalStore.roleIntent || globalStore.role;
    await globalStore.initAppData();
    const role = globalStore.roleIntent || (globalStore.role === "guest" ? fallbackRole : globalStore.role);
    if (role !== "pig") {
      wx.redirectTo({ url: "/pages/role/select/index" });
      return;
    }
    globalStore.setRoleIntent("");
    if (globalStore.currentTable) {
      wx.switchTab({ url: "/pages/user/home/index" });
    }
  },

  handleInput(event: WechatMiniprogram.CustomEvent<{ value: string }>) {
    this.setData({ joinCode: (event.detail.value || "").toUpperCase().slice(0, 4) });
  },

  async handleJoin() {
    const joinCode = (this.data.joinCode || "").trim().toUpperCase();
    if (!joinCode) {
      toast("请输入口令");
      return;
    }
    if (this.data.loading) return;
    this.setData({ loading: true });
    try {
      const result = await joinDiningTable(joinCode);
      globalStore.setCurrentTable(result.table);
      globalStore.setCurrentMember(result.member);
      globalStore.setKeeperProfile(result.keeperProfile);
      await globalStore.initAppData();
      wx.switchTab({ url: "/pages/user/home/index" });
    } catch (error) {
      console.error("join dining table failed", error);
      toast((error as Error).message || "加入失败");
    } finally {
      this.setData({ loading: false });
    }
  },
});
