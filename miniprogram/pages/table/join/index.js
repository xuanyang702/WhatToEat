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
        joinCode: "",
        loading: false,
    },
    onShow() {
        return __awaiter(this, void 0, void 0, function* () {
            const fallbackRole = index_1.globalStore.roleIntent || index_1.globalStore.role;
            yield index_1.globalStore.initAppData();
            const role = index_1.globalStore.roleIntent || (index_1.globalStore.role === "guest" ? fallbackRole : index_1.globalStore.role);
            if (role !== "pig") {
                wx.redirectTo({ url: "/pages/role/select/index" });
                return;
            }
            index_1.globalStore.setRoleIntent("");
            if (index_1.globalStore.currentTable) {
                wx.switchTab({ url: "/pages/user/home/index" });
            }
        });
    },
    handleInput(event) {
        this.setData({ joinCode: (event.detail.value || "").toUpperCase().slice(0, 4) });
    },
    handleJoin() {
        return __awaiter(this, void 0, void 0, function* () {
            const joinCode = (this.data.joinCode || "").trim().toUpperCase();
            if (!joinCode) {
                (0, toast_1.toast)("请输入口令");
                return;
            }
            if (this.data.loading)
                return;
            this.setData({ loading: true });
            try {
                const result = yield (0, profile_1.joinDiningTable)(joinCode);
                index_1.globalStore.setCurrentTable(result.table);
                index_1.globalStore.setCurrentMember(result.member);
                index_1.globalStore.setKeeperProfile(result.keeperProfile);
                yield index_1.globalStore.initAppData();
                wx.switchTab({ url: "/pages/user/home/index" });
            }
            catch (error) {
                console.error("join dining table failed", error);
                (0, toast_1.toast)(error.message || "加入失败");
            }
            finally {
                this.setData({ loading: false });
            }
        });
    },
});
