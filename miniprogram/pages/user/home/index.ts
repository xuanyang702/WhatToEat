import { createStoreBindings } from "mobx-miniprogram-bindings";
import { appConfig } from "../../../config/appConfig";
import { fetchDishes } from "../../../services/dish";
import { submitOrder } from "../../../services/order";
import { globalStore } from "../../../store/index";
import { applyTabBar } from "../../../utils/tabBar";
import { toast } from "../../../utils/toast";
import type { CartItem, CategoryItem, Dish } from "../../../types/entities";

type PageCartItem = CartItem & { selected: boolean };

type MenuCategory = (CategoryItem | { _id: "all"; name: "全部"; icon: "🍽️"; sort: 0 }) & { count: number };

function loadCart(): CartItem[] {
  try {
    return wx.getStorageSync(appConfig.cartStorageKey) || [];
  } catch (error) {
    return [];
  }
}

function saveCart(items: CartItem[]) {
  wx.setStorageSync(appConfig.cartStorageKey, items);
}

Page({
  data: {
    isKeeper: false,
    categories: [{ _id: "all", name: "全部", icon: "🍽️", sort: 0, count: 0 }] as MenuCategory[],
    activeCateId: "all",
    keyword: "",
    dishList: [] as Dish[],
    filteredList: [] as Dish[],
    cart: [] as PageCartItem[],
    totalSweet: 0,
    note: "",
    cartExpanded: false,
    previewVisible: false,
    previewImage: "",
    loading: true,
    submitLoading: false,
    hasTable: false,
    emptyTitle: "",
    emptyDesc: "",
  },

  storeBindings: null as WechatMiniprogram.Component.TrivialInstance | null,

  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store: globalStore,
      fields: ["userProfile", "currentTable", "keeperProfile"],
    });
  },

  onUnload() {
    this.storeBindings?.destroyStoreBindings?.();
  },

  async onShow() {
    await globalStore.initAppData();
    applyTabBar(globalStore.role);
    if (globalStore.role === "guest") {
      wx.reLaunch({ url: "/pages/auth/login/index" });
      return;
    }
    if (globalStore.role === "none") {
      wx.reLaunch({ url: "/pages/role/select/index" });
      return;
    }

    const isKeeper = globalStore.isKeeper;
    this.setData({
      isKeeper,
      hasTable: !!globalStore.currentTable,
    });

    await this.loadDishes(isKeeper ? "keeper" : "pig", true);
    if (isKeeper) {
      this.syncCartState([]);
      return;
    }
    this.restoreCart();
  },

  async onPullDownRefresh() {
    await this.loadDishes(globalStore.isKeeper ? "keeper" : "pig", true);
    if (globalStore.isKeeper) {
      this.syncCartState([]);
    } else {
      this.restoreCart();
    }
    wx.stopPullDownRefresh();
  },

  async loadDishes(role: "keeper" | "pig", silent = false) {
    const shouldShowLoading = !silent || this.data.dishList.length === 0;
    if (shouldShowLoading) {
      this.setData({ loading: true, hasTable: !!globalStore.currentTable });
    } else {
      this.setData({ hasTable: !!globalStore.currentTable });
    }
    try {
      const result = await fetchDishes(role);
      globalStore.setCategories(result.categories);
      globalStore.setDishes(result.dishes);
      const categoryCountMap = new Map<string, number>();
      result.dishes.forEach((dish) => {
        categoryCountMap.set(dish.cate_id, (categoryCountMap.get(dish.cate_id) || 0) + 1);
      });
      const categories: MenuCategory[] = [
        { _id: "all", name: "全部", icon: "🍽️", sort: 0, count: result.dishes.length },
        ...result.categories.map((item) => ({
          ...item,
          count: categoryCountMap.get(item._id) || 0,
        })),
      ];
      this.setData({ categories, dishList: result.dishes });
      this.applyFilter(this.data.activeCateId || "all", this.data.keyword || "", result.dishes);
      this.syncEmptyState(role, result.dishes.length);
    } catch (error) {
      console.error("load dishes failed", error);
      toast((error as Error).message || "加载菜品失败");
      this.syncEmptyState(role, 0);
    } finally {
      if (shouldShowLoading) {
        this.setData({ loading: false, hasTable: !!globalStore.currentTable });
      } else {
        this.setData({ hasTable: !!globalStore.currentTable });
      }
    }
  },

  syncEmptyState(role: "keeper" | "pig", dishCount: number) {
    if (role === "keeper") {
      if (!globalStore.currentTable) {
        this.setData({
          emptyTitle: dishCount > 0 ? "先绑定小饭桌，再分享给家人" : "先上传第一道菜，再去绑定小饭桌",
          emptyDesc:
            dishCount > 0
              ? "你已经有菜单内容了，去“我的”里管理小饭桌，创建口令后别人才能看到这些菜品。"
              : "菜品可以提前上传和预览；创建小饭桌并分享口令后，加入这张桌的人才能看到。",
        });
        return;
      }
      if (!dishCount) {
        this.setData({
          emptyTitle: "你的菜单还是空的",
          emptyDesc: "去“我的 -> 菜品管理”上传菜品，首页会按照分类展示给你预览。",
        });
        return;
      }
      this.setData({ emptyTitle: "", emptyDesc: "" });
      return;
    }

    if (!globalStore.currentTable) {
      this.setData({
        emptyTitle: "先加入一张小饭桌",
        emptyDesc: "加入后，底部菜单页就会展示这张桌的分类和菜品。",
      });
      return;
    }
    if (!dishCount) {
      this.setData({
        emptyTitle: "这张餐桌还没有可点菜品",
        emptyDesc: "等饲养员上传菜品并上架后，这里会按分类展示。",
      });
      return;
    }
    this.setData({ emptyTitle: "", emptyDesc: "" });
  },

  restoreCart() {
    const cart = loadCart();
    const legal = cart.filter((item) => this.data.dishList.some((dish) => dish._id === item.dish_id));
    globalStore.setCart(legal);
    saveCart(legal);
    this.syncCartState(legal);
  },

  syncCartState(cart: CartItem[]) {
    const dishMap = new Map(this.data.dishList.map((dish) => [dish._id, dish]));
    const next = cart.map((item) => ({
      ...item,
      selected: !!dishMap.get(item.dish_id),
    }));
    const totalSweet = next.reduce((sum, item) => sum + item.quantity * item.sweet_value, 0);
    this.setData({ cart: next, totalSweet, cartExpanded: cart.length > 0 ? this.data.cartExpanded : false });
    globalStore.setCart(cart);
  },

  applyFilter(cateId: string, keyword: string, sourceList?: Dish[]) {
    const targetList = sourceList || this.data.dishList;
    const normalizedKeyword = (keyword || "").trim().toLowerCase();
    const filtered = targetList.filter((item) => {
      const matchCategory = cateId === "all" ? true : item.cate_id === cateId;
      const matchKeyword = !normalizedKeyword
        ? true
        : [item.name, item.description, item.taste, item.categoryName]
            .filter(Boolean)
            .some((field) => `${field}`.toLowerCase().includes(normalizedKeyword));
      return matchCategory && matchKeyword;
    });
    this.setData({ activeCateId: cateId, keyword, filteredList: filtered });
  },

  handleCategoryTap(event: WechatMiniprogram.BaseEvent) {
    const { id } = event.currentTarget.dataset as { id: string };
    this.applyFilter(id || "all", this.data.keyword || "");
  },

  handleSearchInput(event: WechatMiniprogram.CustomEvent<{ value: string }>) {
    const keyword = event.detail.value || "";
    this.applyFilter(this.data.activeCateId || "all", keyword);
  },

  handleClearSearch() {
    this.applyFilter(this.data.activeCateId || "all", "");
  },

  handleNoteInput(event: WechatMiniprogram.CustomEvent<{ value: string }>) {
    this.setData({ note: event.detail.value || "" });
  },

  handleAddDish(event: WechatMiniprogram.BaseEvent) {
    if (this.data.isKeeper || !globalStore.currentTable) return;
    const { id } = event.currentTarget.dataset as { id: string };
    const dish = this.data.dishList.find((item) => item._id === id);
    if (!dish) return;
    if (dish.stock <= 0) {
      toast("这道菜暂时售罄");
      return;
    }
    const cart = [...loadCart()];
    const index = cart.findIndex((item) => item.dish_id === id);
    if (index >= 0) {
      const nextQty = cart[index].quantity + 1;
      if (nextQty > dish.stock) {
        toast("库存不足啦");
        return;
      }
      cart[index].quantity = nextQty;
    } else {
      cart.push({
        dish_id: dish._id,
        name: dish.name,
        quantity: 1,
        sweet_value: dish.sweet_value,
        image_url: dish.image_url,
        item_note: "",
      });
    }
    saveCart(cart);
    this.syncCartState(cart);
    this.setData({ cartExpanded: true });
  },

  handleStepCart(event: WechatMiniprogram.BaseEvent) {
    const { id, delta } = event.currentTarget.dataset as { id: string; delta: number };
    const cart = [...loadCart()];
    const index = cart.findIndex((item) => item.dish_id === id);
    if (index < 0) return;
    const dish = this.data.dishList.find((item) => item._id === id);
    if (!dish) return;
    const nextQty = cart[index].quantity + Number(delta || 0);
    if (nextQty <= 0) {
      cart.splice(index, 1);
    } else {
      if (nextQty > dish.stock) {
        toast("库存不足啦");
        return;
      }
      cart[index].quantity = nextQty;
    }
    saveCart(cart);
    this.syncCartState(cart);
  },

  handleItemNote(event: WechatMiniprogram.CustomEvent<{ value: string }>) {
    const { id } = event.currentTarget.dataset as { id: string };
    const cart = [...loadCart()];
    const index = cart.findIndex((item) => item.dish_id === id);
    if (index < 0) return;
    cart[index].item_note = event.detail.value || "";
    saveCart(cart);
    this.syncCartState(cart);
  },

  async handleSubmitOrder() {
    if (!globalStore.currentTable) {
      toast("请先加入小饭桌");
      return;
    }
    const cart = loadCart();
    if (!cart.length) {
      toast("请先加入菜品");
      return;
    }
    if (this.data.submitLoading) return;
    this.setData({ submitLoading: true });
    try {
      const result = await submitOrder({
        items: cart.map((item) => ({
          dish_id: item.dish_id,
          quantity: item.quantity,
          item_note: item.item_note || "",
        })),
        note: this.data.note,
      });
      globalStore.updateOrder(result.order);
      saveCart([]);
      this.syncCartState([]);
      this.setData({ note: "" });
      toast("订单已提交");
      wx.switchTab({ url: "/pages/user/cart/index" });
    } catch (error) {
      console.error("submit order failed", error);
      toast((error as Error).message || "提交失败");
    } finally {
      this.setData({ submitLoading: false });
    }
  },

  handleGoKeeperManage() {
    wx.navigateTo({ url: "/pages/chef/dishes/index" });
  },

  handleGoTableManage() {
    wx.navigateTo({ url: "/pages/table/manage/index" });
  },

  handleGoJoinTable() {
    wx.navigateTo({ url: "/pages/table/join/index" });
  },

  handleToggleCart() {
    if (!this.data.cart.length) return;
    this.setData({ cartExpanded: !this.data.cartExpanded });
  },

  handlePreviewImage(event: WechatMiniprogram.BaseEvent) {
    const { src } = event.currentTarget.dataset as { src?: string };
    if (!src) return;
    this.setData({ previewVisible: true, previewImage: src });
  },

  handleClosePreview() {
    this.setData({ previewVisible: false, previewImage: "" });
  },

  noop() {},
});
