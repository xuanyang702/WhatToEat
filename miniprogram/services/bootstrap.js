"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchBootstrap = fetchBootstrap;
const api_1 = require("./api");
function fetchBootstrap() {
    return (0, api_1.callService)("bootstrap");
}
