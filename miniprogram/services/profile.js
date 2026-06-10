"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chooseRole = chooseRole;
exports.createDiningTable = createDiningTable;
exports.joinDiningTable = joinDiningTable;
exports.resetIdentity = resetIdentity;
const api_1 = require("./api");
function chooseRole(role) {
    return (0, api_1.callService)("chooseRole", { role });
}
function createDiningTable(max_members) {
    return (0, api_1.callService)("createDiningTable", { max_members });
}
function joinDiningTable(join_code) {
    return (0, api_1.callService)("joinDiningTable", { join_code });
}
function resetIdentity() {
    return (0, api_1.callService)("resetIdentity");
}
