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
const index_1 = require("../../store/index");
function hasSyncedWechatProfile() {
    return !!index_1.globalStore.userProfile && (!!index_1.globalStore.userProfile.avatarUrl || index_1.globalStore.userProfile.nickname !== "微信用户");
}
Page({
    data: {
        loading: true,
    },
    onShow() {
        return __awaiter(this, void 0, void 0, function* () {
            this.setData({ loading: true });
            yield index_1.globalStore.initAppData();
            const role = index_1.globalStore.role;
            if (role === "guest") {
                wx.reLaunch({ url: "/pages/auth/login/index" });
                return;
            }
            if (role === "none") {
                wx.reLaunch({ url: hasSyncedWechatProfile() ? "/pages/role/select/index" : "/pages/auth/login/index" });
                return;
            }
            wx.switchTab({ url: "/pages/user/home/index" });
        });
    },
});
