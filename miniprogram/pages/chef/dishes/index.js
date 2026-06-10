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
const dish_1 = require("../../../services/dish");
const index_1 = require("../../../store/index");
const toast_1 = require("../../../utils/toast");
Page({
    data: {
        loading: true,
        dishes: [],
        categories: [],
        showForm: false,
        form: {
            dishId: "",
            cate_id: "",
            name: "",
            image_url: "",
            description: "",
            sweet_value: 0,
            taste: "",
            stock: 0,
            is_active: true,
        },
        saving: false,
        selectedCategoryName: "",
    },
    storeBindings: null,
    onLoad() {
        this.storeBindings = (0, mobx_miniprogram_bindings_1.createStoreBindings)(this, {
            store: index_1.globalStore,
            fields: ["categories"],
        });
    },
    onUnload() {
        var _a, _b;
        (_b = (_a = this.storeBindings) === null || _a === void 0 ? void 0 : _a.destroyStoreBindings) === null || _b === void 0 ? void 0 : _b.call(_a);
    },
    onShow() {
        return __awaiter(this, void 0, void 0, function* () {
            yield index_1.globalStore.initAppData();
            if (!index_1.globalStore.isKeeper) {
                wx.switchTab({ url: "/pages/user/home/index" });
                return;
            }
            yield this.loadDishes();
        });
    },
    loadDishes() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            this.setData({ loading: true });
            try {
                const result = yield (0, dish_1.fetchDishes)("keeper");
                index_1.globalStore.setCategories(result.categories);
                index_1.globalStore.setDishes(result.dishes);
                this.setData({ dishes: result.dishes, categories: result.categories, selectedCategoryName: ((_a = result.categories[0]) === null || _a === void 0 ? void 0 : _a.name) || "" });
            }
            catch (error) {
                console.error("load keeper dishes failed", error);
                (0, toast_1.toast)(error.message || "加载失败");
            }
            finally {
                this.setData({ loading: false });
            }
        });
    },
    openCreate() {
        var _a, _b;
        const fallback = ((_a = this.data.categories[0]) === null || _a === void 0 ? void 0 : _a._id) || "";
        this.setData({
            showForm: true,
            form: {
                dishId: "",
                cate_id: fallback,
                name: "",
                image_url: "",
                description: "",
                sweet_value: 0,
                taste: "",
                stock: 0,
                is_active: true,
            },
            selectedCategoryName: ((_b = this.data.categories[0]) === null || _b === void 0 ? void 0 : _b.name) || "",
        });
    },
    openEdit(event) {
        var _a;
        const { id } = event.currentTarget.dataset;
        const dish = this.data.dishes.find((item) => item._id === id);
        if (!dish)
            return;
        this.setData({
            showForm: true,
            form: {
                dishId: dish._id,
                cate_id: dish.cate_id,
                name: dish.name,
                image_url: dish.image_url,
                description: dish.description,
                sweet_value: dish.sweet_value,
                taste: dish.taste,
                stock: dish.stock,
                is_active: dish.is_active,
            },
            selectedCategoryName: ((_a = this.data.categories.find((item) => item._id === dish.cate_id)) === null || _a === void 0 ? void 0 : _a.name) || "",
        });
    },
    closeForm() {
        this.setData({ showForm: false });
    },
    handleInput(event) {
        const { field } = event.currentTarget.dataset;
        if (!field)
            return;
        const raw = event.detail.value || "";
        const numeric = ["sweet_value", "stock"].includes(field);
        this.setData({ [`form.${field}`]: numeric ? Number(raw || 0) : raw });
    },
    handleCategoryChange(event) {
        const index = Number(event.detail.value || 0);
        const category = this.data.categories[index];
        if (!category)
            return;
        this.setData({ "form.cate_id": category._id, selectedCategoryName: category.name });
    },
    handleStatusChange(event) {
        this.setData({ "form.is_active": !!event.detail.value });
    },
    handlePickImage() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                const res = yield wx.chooseMedia({ count: 1, mediaType: ["image"], sourceType: ["album", "camera"] });
                const tempFilePath = (_b = (_a = res.tempFiles) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.tempFilePath;
                if (!tempFilePath)
                    return;
                const suffix = tempFilePath.split('.').pop() || 'jpg';
                const upload = yield wx.cloud.uploadFile({
                    cloudPath: `dishes/${Date.now()}-${Math.random().toString(16).slice(2)}.${suffix}`,
                    filePath: tempFilePath,
                });
                this.setData({ "form.image_url": upload.fileID });
                (0, toast_1.toast)("图片已上传，可直接预览");
            }
            catch (error) {
                const message = (error === null || error === void 0 ? void 0 : error.errMsg) || "";
                if (message.includes("cancel"))
                    return;
                console.error("upload failed", error);
                (0, toast_1.toast)("上传失败");
            }
        });
    },
    handleSave() {
        return __awaiter(this, void 0, void 0, function* () {
            const form = this.data.form;
            if (!form.name || !form.cate_id) {
                (0, toast_1.toast)("请填写菜名和分类");
                return;
            }
            if (this.data.saving)
                return;
            this.setData({ saving: true });
            try {
                const result = yield (0, dish_1.saveDish)({
                    dishId: form.dishId,
                    cate_id: form.cate_id,
                    name: form.name,
                    image_url: form.image_url,
                    description: form.description,
                    sweet_value: Number(form.sweet_value || 0),
                    taste: form.taste,
                    stock: Number(form.stock || 0),
                    is_active: !!form.is_active,
                });
                index_1.globalStore.upsertDish(result.dish);
                (0, toast_1.toast)("菜品已保存");
                this.setData({ showForm: false });
                yield this.loadDishes();
            }
            catch (error) {
                console.error("save dish failed", error);
                (0, toast_1.toast)(error.message || "保存失败");
            }
            finally {
                this.setData({ saving: false });
            }
        });
    },
    handleToggle(event) {
        return __awaiter(this, void 0, void 0, function* () {
            const { id, active } = event.currentTarget.dataset;
            try {
                const result = yield (0, dish_1.toggleDishStatus)(id, !active);
                index_1.globalStore.upsertDish(result.dish);
                yield this.loadDishes();
            }
            catch (error) {
                console.error("toggle dish failed", error);
                (0, toast_1.toast)(error.message || "操作失败");
            }
        });
    },
    handleQuickStock(event) {
        return __awaiter(this, void 0, void 0, function* () {
            const { id, stock, price } = event.currentTarget.dataset;
            try {
                const result = yield (0, dish_1.updateDishStock)(id, Number(stock || 0) + 1, Number(price || 0));
                index_1.globalStore.upsertDish(result.dish);
                yield this.loadDishes();
            }
            catch (error) {
                console.error("quick stock failed", error);
                (0, toast_1.toast)(error.message || "调整失败");
            }
        });
    },
});
