"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDefaultEnvId = getDefaultEnvId;
const { envList } = require("../envList");
function getDefaultEnvId() {
    if (Array.isArray(envList) && envList.length > 0) {
        return envList[0].envId;
    }
    return "";
}
