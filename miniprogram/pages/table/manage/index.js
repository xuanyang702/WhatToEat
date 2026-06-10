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
const profile_1 = require("../../../services/profile");
const index_1 = require("../../../store/index");
const toast_1 = require("../../../utils/toast");
Page({
    data: {
        loading: false,
        table: index_1.globalStore.currentTable,
    },
    onShow() {
        return __awaiter(this, void 0, void 0, function* () {
            const fallbackRole = index_1.globalStore.roleIntent || index_1.globalStore.role;
            yield index_1.globalStore.initAppData();
            const role = index_1.globalStore.roleIntent || (index_1.globalStore.role === "guest" ? fallbackRole : index_1.globalStore.role);
            if (role !== "keeper") {
                wx.redirectTo({ url: "/pages/role/select/index" });
                return;
            }
            index_1.globalStore.setRoleIntent("");
            this.setData({ table: index_1.globalStore.currentTable });
        });
    },
    handleCreateTable() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.data.loading)
                return;
            this.setData({ loading: true });
            try {
                const result = yield (0, profile_1.createDiningTable)(4);
                index_1.globalStore.setCurrentTable(result.table);
                this.setData({ table: result.table });
                (0, toast_1.toast)("小饭桌已准备好");
            }
            catch (error) {
                console.error("create dining table failed", error);
                (0, toast_1.toast)(error.message || "创建失败");
            }
            finally {
                this.setData({ loading: false });
            }
        });
    },
    handleGoHome() {
        wx.switchTab({ url: "/pages/user/home/index" });
    },
    handleCopyCode() {
        var _a;
        const code = (_a = this.data.table) === null || _a === void 0 ? void 0 : _a.join_code;
        if (!code)
            return;
        wx.setClipboardData({ data: code });
    },
});
