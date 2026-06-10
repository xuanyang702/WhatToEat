"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toast = toast;
function toast(title, duration = 1500) {
    wx.showToast({ title, icon: "none", duration });
}
