"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchOrders = fetchOrders;
exports.submitOrder = submitOrder;
exports.getOrderDetail = getOrderDetail;
exports.updateOrderStatus = updateOrderStatus;
const api_1 = require("./api");
function fetchOrders() {
    return (0, api_1.callService)("ordersList");
}
function submitOrder(payload) {
    return (0, api_1.callService)("submitOrder", payload);
}
function getOrderDetail(orderId) {
    return (0, api_1.callService)("orderDetail", { orderId });
}
function updateOrderStatus(payload) {
    return (0, api_1.callService)("updateOrderStatus", payload);
}
