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
function redirectByRole(role) {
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
    onShow() {
        return __awaiter(this, void 0, void 0, function* () {
            if (!index_1.globalStore.userProfile) {
                yield index_1.globalStore.initAppData();
            }
            if (!index_1.globalStore.userProfile) {
                wx.reLaunch({ url: "/pages/auth/login/index" });
                return;
            }
            if (index_1.globalStore.role === "keeper" || index_1.globalStore.roleIntent === "keeper") {
                redirectByRole("keeper");
                return;
            }
            if (index_1.globalStore.role === "pig" || index_1.globalStore.roleIntent === "pig") {
                redirectByRole("pig");
            }
        });
    },
    handleChooseRole(event) {
        return __awaiter(this, void 0, void 0, function* () {
            const { role } = event.currentTarget.dataset;
            if (!role || this.data.loading)
                return;
            this.setData({ loading: true, loadingRole: role });
            index_1.globalStore.setRoleIntent(role);
            try {
                const result = yield (0, profile_1.chooseRole)(role);
                index_1.globalStore.setUserProfile(result.user);
                index_1.globalStore.initAppData();
                redirectByRole(role);
            }
            catch (error) {
                index_1.globalStore.setRoleIntent("");
                console.error("choose role failed", error);
                (0, toast_1.toast)(error.message || "选择身份失败");
            }
            finally {
                this.setData({ loading: false, loadingRole: "" });
            }
        });
    },
});
