import { createDiningTable } from "../../../services/profile";
import { globalStore } from "../../../store/index";
import { toast } from "../../../utils/toast";

Page({
  data: {
    loading: false,
    table: globalStore.currentTable,
  },

  async onShow() {
    const fallbackRole = globalStore.roleIntent || globalStore.role;
    await globalStore.initAppData();
    const role = globalStore.roleIntent || (globalStore.role === "guest" ? fallbackRole : globalStore.role);
    if (role !== "keeper") {
      wx.redirectTo({ url: "/pages/role/select/index" });
      return;
    }
    globalStore.setRoleIntent("");
    this.setData({ table: globalStore.currentTable });
  },

  async handleCreateTable() {
    if (this.data.loading) return;
    this.setData({ loading: true });
    try {
      const result = await createDiningTable(4);
      globalStore.setCurrentTable(result.table);
      this.setData({ table: result.table });
      toast("小饭桌已准备好");
    } catch (error) {
      console.error("create dining table failed", error);
      toast((error as Error).message || "创建失败");
    } finally {
      this.setData({ loading: false });
    }
  },

  handleGoHome() {
    wx.switchTab({ url: "/pages/user/home/index" });
  },

  handleCopyCode() {
    const code = this.data.table?.join_code;
    if (!code) return;
    wx.setClipboardData({ data: code });
  },
});
