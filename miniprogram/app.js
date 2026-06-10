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
const index_1 = require("./store/index");
const env_1 = require("./utils/env");
const tabBar_1 = require("./utils/tabBar");
App({
    onLaunch() {
        return __awaiter(this, void 0, void 0, function* () {
            if (!wx.cloud) {
                console.error("请使用支持云开发的小程序基础库");
                return;
            }
            const envId = index_1.globalStore.envId || (0, env_1.getDefaultEnvId)();
            if (!envId) {
                console.error("未找到可用的云开发环境 ID，请检查 miniprogram/envList.js");
                return;
            }
            wx.cloud.init({
                env: envId,
                traceUser: true,
            });
            console.log("当前使用环境：", envId);
            yield index_1.globalStore.initAppData();
            (0, tabBar_1.applyTabBar)(index_1.globalStore.role);
        });
    },
    onShow() {
        (0, tabBar_1.applyTabBar)(index_1.globalStore.role);
    },
    globalStore: index_1.globalStore,
});
