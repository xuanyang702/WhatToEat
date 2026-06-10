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
const auth_1 = require("../../../services/auth");
const index_1 = require("../../../store/index");
const toast_1 = require("../../../utils/toast");
function hasSyncedWechatProfile() {
    return !!index_1.globalStore.userProfile && (!!index_1.globalStore.userProfile.avatarUrl || index_1.globalStore.userProfile.nickname !== "微信用户");
}
Page({
    data: {
        loading: false,
    },
    onShow() {
        return __awaiter(this, void 0, void 0, function* () {
            yield index_1.globalStore.initAppData();
            if (index_1.globalStore.role === "keeper" || index_1.globalStore.role === "pig") {
                wx.switchTab({ url: "/pages/user/home/index" });
                return;
            }
            if (index_1.globalStore.role === "none" && hasSyncedWechatProfile()) {
                wx.reLaunch({ url: "/pages/role/select/index" });
            }
        });
    },
    handleWechatLogin() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.data.loading)
                return;
            this.setData({ loading: true });
            try {
                const profile = yield wx.getUserProfile({ desc: "用于创建家庭小饭桌身份资料" });
                const result = yield (0, auth_1.syncWechatProfile)({
                    nickname: profile.userInfo.nickName,
                    avatarUrl: profile.userInfo.avatarUrl,
                });
                index_1.globalStore.setUserProfile(result.user);
                yield index_1.globalStore.initAppData();
                if (result.user.role === "none") {
                    wx.reLaunch({ url: "/pages/role/select/index" });
                    return;
                }
                wx.switchTab({ url: "/pages/user/home/index" });
            }
            catch (error) {
                const message = (error === null || error === void 0 ? void 0 : error.errMsg) || error.message;
                if (message && message.includes("cancel")) {
                    (0, toast_1.toast)("你取消了授权");
                }
                else {
                    console.error("wechat login failed", error);
                    (0, toast_1.toast)(message || "登录失败，请稍后再试");
                }
            }
            finally {
                this.setData({ loading: false });
            }
        });
    },
});
