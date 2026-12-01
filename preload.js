/* Không mở API nào của Node cho web. Chỉ đánh dấu đang chạy bản máy tính. */
const { contextBridge } = require("electron");
contextBridge.exposeInMainWorld("LDM_DESKTOP", { platform: process.platform });
