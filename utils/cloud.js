const runtimeConfig = require("./runtime-config");

const CLOUD_ENV_ID = runtimeConfig.CLOUD_ENV_ID;

function initCloud() {
  if (!wx.cloud) {
    console.warn("[cloud] wx.cloud is unavailable in this runtime");
    return false;
  }

  if (!CLOUD_ENV_ID) {
    console.warn("[cloud] CLOUD_ENV_ID is empty; skip wx.cloud.init for now");
    return false;
  }

  try {
    wx.cloud.init({
      env: CLOUD_ENV_ID,
      traceUser: true,
    });
    return true;
  } catch (error) {
    console.error("[cloud] init failed", error);
    return false;
  }
}

module.exports = {
  CLOUD_ENV_ID,
  initCloud,
};
