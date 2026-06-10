const { envList } = require("../envList");

export function getDefaultEnvId(): string {
  if (Array.isArray(envList) && envList.length > 0) {
    return envList[0].envId;
  }
  return "";
}
