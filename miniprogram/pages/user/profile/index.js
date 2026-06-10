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
const mobx_miniprogram_bindings_1 = require("mobx-miniprogram-bindings");
const appConfig_1 = require("../../../config/appConfig");
const profile_1 = require("../../../services/profile");
const index_1 = require("../../../store/index");
const tabBar_1 = require("../../../utils/tabBar");
const toast_1 = require("../../../utils/toast");
function getTableStatus() {
    if (index_1.globalStore.isKeeper) {
        return index_1.globalStore.currentTable ? "已创建，可分享口令给家人" : "未创建，去管理小饭桌生成口令";
    }
    return index_1.globalStore.currentTable ? "已加入当前小饭桌" : "未加入，加入后才能看见对应菜单";
}
function getRoleTip() {
    if (index_1.globalStore.isKeeper) {
        return "先在菜品管理上传菜品，再去管理小饭桌创建口令。";
    }
    if (index_1.globalStore.isPig) {
        return "加入小饭桌后，就能在菜单页按分类浏览并下单。";
    }
    return "请选择你的身份开始使用。";
}
Page({
    data: {
        userProfile: index_1.globalStore.userProfile,
        currentTable: index_1.globalStore.currentTable,
        keeperProfile: index_1.globalStore.keeperProfile,
        tableStatus: "",
        roleTip: "",
    },
    storeBindings: null,
    onLoad() {
        this.storeBindings = (0, mobx_miniprogram_bindings_1.createStoreBindings)(this, {
            store: index_1.globalStore,
            fields: ["userProfile", "currentTable", "keeperProfile"],
        });
    },
    onUnload() {
        var _a, _b;
        (_b = (_a = this.storeBindings) === null || _a === void 0 ? void 0 : _a.destroyStoreBindings) === null || _b === void 0 ? void 0 : _b.call(_a);
    },
    onShow() {
        return __awaiter(this, void 0, void 0, function* () {
            yield index_1.globalStore.initAppData();
            (0, tabBar_1.applyTabBar)(index_1.globalStore.role);
            this.setData({
                userProfile: index_1.globalStore.userProfile,
                currentTable: index_1.globalStore.currentTable,
                keeperProfile: index_1.globalStore.keeperProfile,
                tableStatus: getTableStatus(),
                roleTip: getRoleTip(),
            });
            if (!index_1.globalStore.userProfile) {
                wx.reLaunch({ url: "/pages/auth/login/index" });
            }
        });
    },
    handleTableAction() {
        if (index_1.globalStore.isKeeper) {
            wx.navigateTo({ url: "/pages/table/manage/index" });
            return;
        }
        if (!index_1.globalStore.currentTable) {
            wx.navigateTo({ url: "/pages/table/join/index" });
            return;
        }
        wx.showToast({ title: "你已加入当前小饭桌", icon: "none" });
    },
    handleDishManage() {
        wx.navigateTo({ url: "/pages/chef/dishes/index" });
    },
    handleSwitchRole() {
        wx.showModal({
            title: "切换身份",
            content: "将清空当前设备购物车，并退出当前身份，然后回到身份选择页重新选择。",
            success: (res) => __awaiter(this, void 0, void 0, function* () {
                if (!res.confirm)
                    return;
                try {
                    yield (0, profile_1.resetIdentity)();
                    wx.removeStorageSync(appConfig_1.appConfig.cartStorageKey);
                    index_1.globalStore.resetSession();
                    yield index_1.globalStore.initAppData();
                    (0, tabBar_1.applyTabBar)(index_1.globalStore.role);
                    (0, toast_1.toast)("已退出当前身份");
                    wx.reLaunch({ url: "/pages/role/select/index" });
                }
                catch (error) {
                    console.error("switch role failed", error);
                    (0, toast_1.toast)(error.message || "切换身份失败");
                }
            }),
        });
    },
});
