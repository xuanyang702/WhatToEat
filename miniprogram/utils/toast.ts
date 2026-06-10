export function toast(title: string, duration = 1500) {
  wx.showToast({ title, icon: "none", duration });
}
