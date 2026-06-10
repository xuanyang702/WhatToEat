"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchDishes = fetchDishes;
exports.saveDish = saveDish;
exports.updateDishStock = updateDishStock;
exports.toggleDishStatus = toggleDishStatus;
const api_1 = require("./api");
function fetchDishes(role) {
    return (0, api_1.callService)("dishesList", { role });
}
function saveDish(payload) {
    return (0, api_1.callService)("saveDish", payload);
}
function updateDishStock(dishId, stock, sweet_value) {
    return (0, api_1.callService)("updateDishStock", { dishId, stock, sweet_value });
}
function toggleDishStatus(dishId, is_active) {
    return (0, api_1.callService)("toggleDishStatus", { dishId, is_active });
}
