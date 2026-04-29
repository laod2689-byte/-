let cloudEnvId = "";
let apiBaseUrl = "http://127.0.0.1:3000/api";

try {
  const cloudbaseConfig = require("../cloudbaserc.json");
  if (
    cloudbaseConfig &&
    typeof cloudbaseConfig.envId === "string" &&
    cloudbaseConfig.envId &&
    !cloudbaseConfig.envId.includes("replace-with")
  ) {
    cloudEnvId = cloudbaseConfig.envId;
  }
} catch (error) {
  // Optional local file.
}

try {
  const localConfig = require("../local.config.js");
  if (localConfig && typeof localConfig.apiBaseUrl === "string" && localConfig.apiBaseUrl) {
    apiBaseUrl = localConfig.apiBaseUrl;
  }
  if (localConfig && typeof localConfig.cloudEnvId === "string" && localConfig.cloudEnvId) {
    cloudEnvId = localConfig.cloudEnvId;
  }
} catch (error) {
  // Optional local file.
}

module.exports = {
  CLOUD_ENV_ID: cloudEnvId,
  API_BASE_URL: apiBaseUrl,
};
