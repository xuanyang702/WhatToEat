interface CloudResult<T> {
  code: number;
  data: T;
  message?: string;
}

const SERVICE_NAME = "familyTableService";

function normalizeCloudError(error: unknown) {
  const message =
    (error as WechatMiniprogram.GeneralCallbackResult | undefined)?.errMsg ||
    (error as Error | undefined)?.message ||
    "";

  if (!message) {
    return new Error("请求失败，请稍后重试");
  }
  if (message.includes("cloud.callFunction:fail") && message.includes("FunctionName")) {
    return new Error(`云函数 ${SERVICE_NAME} 未部署，请先上传云函数`);
  }
  if (message.includes("INVALID_CREDENTIAL") || message.includes("env")) {
    return new Error("云开发环境未配置正确，请检查 envList.js 中的 envId");
  }
  if (message.includes("DATABASE_COLLECTION_NOT_EXIST") || message.includes("Db or Table not exist")) {
    const collection = message.match(/Db or Table not exist:\s*([A-Za-z0-9_-]+)/)?.[1];
    return new Error(collection ? `云数据库集合 ${collection} 不存在，请先在云开发控制台创建` : "云数据库集合不存在，请先在云开发控制台创建");
  }
  return new Error(message.replace(/^cloud\.callFunction:fail\s*/i, "").trim() || "请求失败");
}

export async function callService<T>(action: string, data?: Record<string, unknown>) {
  let res: WechatMiniprogram.CallFunctionSuccessCallbackResult;
  try {
    res = await wx.cloud.callFunction({
      name: SERVICE_NAME,
      data: {
        action,
        ...(data || {}),
      },
    });
  } catch (error) {
    throw normalizeCloudError(error);
  }

  const result = res.result as CloudResult<T> | undefined;
  if (!result) {
    throw new Error("云函数返回为空");
  }
  if (result.code !== 200) {
    throw new Error(result.message || "请求失败");
  }
  return result.data;
}
