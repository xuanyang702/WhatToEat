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
exports.callService = callService;
const SERVICE_NAME = "familyTableService";
function normalizeCloudError(error) {
    const message = (error === null || error === void 0 ? void 0 : error.errMsg) || (error === null || error === void 0 ? void 0 : error.message) || "";
    if (!message) {
        return new Error("请求失败，请稍后重试");
    }
    if (message.includes("cloud.callFunction:fail") && message.includes("FunctionName")) {
        return new Error(`云函数 ${SERVICE_NAME} 未部署，请先上传云函数`);
    }
    if (message.includes("INVALID_CREDENTIAL") || message.includes("env")) {
        return new Error("云开发环境未配置正确，请检查 envList.js 中的 envId");
    }
    if (message.includes("DATABASE_COLLECTION_NOT_EXIST") || message.includes("Db or Table not exist")) {
        const matched = message.match(/Db or Table not exist:\s*([A-Za-z0-9_-]+)/);
        const collection = matched ? matched[1] : "";
        return new Error(collection ? `云数据库集合 ${collection} 不存在，请先在云开发控制台创建` : "云数据库集合不存在，请先在云开发控制台创建");
    }
    return new Error(message.replace(/^cloud\.callFunction:fail\s*/i, "").trim() || "请求失败");
}
function callService(action, data) {
    return __awaiter(this, void 0, void 0, function* () {
        let res;
        try {
            res = yield wx.cloud.callFunction({
                name: SERVICE_NAME,
                data: Object.assign({ action }, (data || {})),
            });
        }
        catch (error) {
            throw normalizeCloudError(error);
        }
        const result = res.result;
        if (!result) {
            throw new Error("云函数返回为空");
        }
        if (result.code !== 200) {
            throw new Error(result.message || "请求失败");
        }
        return result.data;
    });
}
