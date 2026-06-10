import { createStoreBindings } from "mobx-miniprogram-bindings";
import { fetchDishes, saveDish, toggleDishStatus, updateDishStock } from "../../../services/dish";
import { globalStore } from "../../../store/index";
import { toast } from "../../../utils/toast";
import type { Dish } from "../../../types/entities";

Page({
  data: {
    loading: true,
    dishes: [] as Dish[],
    categories: [] as Array<{ _id: string; name: string }>,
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

  storeBindings: null as WechatMiniprogram.Component.TrivialInstance | null,

  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store: globalStore,
      fields: ["categories"],
    });
  },

  onUnload() {
    this.storeBindings?.destroyStoreBindings?.();
  },

  async onShow() {
    await globalStore.initAppData();
    if (!globalStore.isKeeper) {
      wx.switchTab({ url: "/pages/user/home/index" });
      return;
    }
    await this.loadDishes();
  },

  async loadDishes() {
    this.setData({ loading: true });
    try {
      const result = await fetchDishes("keeper");
      globalStore.setCategories(result.categories);
      globalStore.setDishes(result.dishes);
      this.setData({ dishes: result.dishes, categories: result.categories, selectedCategoryName: result.categories[0]?.name || "" });
    } catch (error) {
      console.error("load keeper dishes failed", error);
      toast((error as Error).message || "加载失败");
    } finally {
      this.setData({ loading: false });
    }
  },

  openCreate() {
    const fallback = this.data.categories[0]?._id || "";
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
      selectedCategoryName: this.data.categories[0]?.name || "",
    });
  },

  openEdit(event: WechatMiniprogram.BaseEvent) {
    const { id } = event.currentTarget.dataset as { id: string };
    const dish = this.data.dishes.find((item) => item._id === id);
    if (!dish) return;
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
      selectedCategoryName: this.data.categories.find((item) => item._id === dish.cate_id)?.name || "",
    });
  },

  closeForm() {
    this.setData({ showForm: false });
  },

  handleInput(event: WechatMiniprogram.CustomEvent<{ value: string }>) {
    const { field } = event.currentTarget.dataset as { field: string };
    if (!field) return;
    const raw = event.detail.value || "";
    const numeric = ["sweet_value", "stock"].includes(field);
    this.setData({ [`form.${field}`]: numeric ? Number(raw || 0) : raw });
  },

  handleCategoryChange(event: WechatMiniprogram.CustomEvent<{ value: number }>) {
    const index = Number(event.detail.value || 0);
    const category = this.data.categories[index];
    if (!category) return;
    this.setData({ "form.cate_id": category._id, selectedCategoryName: category.name });
  },

  handleStatusChange(event: WechatMiniprogram.CustomEvent<{ value: boolean }>) {
    this.setData({ "form.is_active": !!event.detail.value });
  },

  async handlePickImage() {
    try {
      const res = await wx.chooseMedia({ count: 1, mediaType: ["image"], sourceType: ["album", "camera"] });
      const tempFilePath = res.tempFiles?.[0]?.tempFilePath;
      if (!tempFilePath) return;
      const suffix = tempFilePath.split('.').pop() || 'jpg';
      const upload = await wx.cloud.uploadFile({
        cloudPath: `dishes/${Date.now()}-${Math.random().toString(16).slice(2)}.${suffix}`,
        filePath: tempFilePath,
      });
      this.setData({ "form.image_url": upload.fileID });
      toast("图片已上传，可直接预览");
    } catch (error) {
      const message = (error as WechatMiniprogram.GeneralCallbackResult)?.errMsg || "";
      if (message.includes("cancel")) return;
      console.error("upload failed", error);
      toast("上传失败");
    }
  },

  async handleSave() {
    const form = this.data.form;
    if (!form.name || !form.cate_id) {
      toast("请填写菜名和分类");
      return;
    }
    if (this.data.saving) return;
    this.setData({ saving: true });
    try {
      const result = await saveDish({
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
      globalStore.upsertDish(result.dish);
      toast("菜品已保存");
      this.setData({ showForm: false });
      await this.loadDishes();
    } catch (error) {
      console.error("save dish failed", error);
      toast((error as Error).message || "保存失败");
    } finally {
      this.setData({ saving: false });
    }
  },

  async handleToggle(event: WechatMiniprogram.BaseEvent) {
    const { id, active } = event.currentTarget.dataset as { id: string; active: boolean };
    try {
      const result = await toggleDishStatus(id, !active);
      globalStore.upsertDish(result.dish);
      await this.loadDishes();
    } catch (error) {
      console.error("toggle dish failed", error);
      toast((error as Error).message || "操作失败");
    }
  },

  async handleQuickStock(event: WechatMiniprogram.BaseEvent) {
    const { id, stock, price } = event.currentTarget.dataset as { id: string; stock: number; price: number };
    try {
      const result = await updateDishStock(id, Number(stock || 0) + 1, Number(price || 0));
      globalStore.upsertDish(result.dish);
      await this.loadDishes();
    } catch (error) {
      console.error("quick stock failed", error);
      toast((error as Error).message || "调整失败");
    }
  },
});
