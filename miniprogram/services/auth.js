"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncWechatProfile = syncWechatProfile;
const api_1 = require("./api");
function syncWechatProfile(payload) {
    return (0, api_1.callService)("authSyncProfile", payload);
}
