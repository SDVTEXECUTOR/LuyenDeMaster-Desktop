/* Luyện Đề Master — bản máy tính (Electron)
   Mở https://luyendemaster.vercel.app trong cửa sổ riêng (web có khóa domain nên phải tải từ đúng địa chỉ này). */
const { app, BrowserWindow, Menu, shell, session } = require("electron");
const path = require("path");

const SITE = "https://luyendemaster.vercel.app";
const SITE_HOST = "luyendemaster.vercel.app";
/* Các host được phép mở trong cửa sổ app (Firebase đăng nhập/dữ liệu, font...). Host khác => mở bằng trình duyệt. */
const ALLOW = [SITE_HOST, "firebaseapp.com", "firebaseio.com", "googleapis.com", "gstatic.com"];
const okHost = (h) => ALLOW.some((a) => h === a || h.endsWith("." + a));

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win;
function create() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 900, minHeight: 600,
    backgroundColor: "#0f172a",
    title: "Luyện Đề Master",
    icon: path.join(__dirname, "build", "icon.png"),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      devTools: false, preload: path.join(__dirname, "preload.js"),
    },
  });
  win.once("ready-to-show", () => win.show());

  /* UA có "LuyenDeMasterApp" giống bản Android để web nhận ra đang chạy trong app */
  const ua = win.webContents.getUserAgent()
    .replace(/\sElectron\/\S+/, "")
    .replace(/\s(?!Chrome|Safari|Mozilla|AppleWebKit|Version)[A-Za-z0-9_.-]+\/\d[\d.]*(?=\sChrome)/, "");
  win.webContents.setUserAgent(ua + " LuyenDeMasterApp LuyenDeMasterDesktop");

  win.loadURL(SITE);

  win.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const u = new URL(url);
      if (u.protocol === "https:" && u.hostname === SITE_HOST) return { action: "allow" };
      if (u.protocol === "https:" || u.protocol === "http:" || u.protocol === "mailto:") shell.openExternal(url);
    } catch (e) {}
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    try {
      const u = new URL(url);
      if (u.protocol === "file:") return;
      if (!okHost(u.hostname)) { e.preventDefault(); shell.openExternal(url); }
    } catch (err) { e.preventDefault(); }
  });

  /* Mất mạng / lỗi tải trang chính => hiện trang offline có nút Thử lại */
  win.webContents.on("did-fail-load", (_e, code, _d, url, isMain) => {
    if (!isMain || code === -3 /* ABORTED */) return;
    if (url && url.startsWith("file:")) return;
    win.loadFile(path.join(__dirname, "app", "offline.html"));
  });
}

function buildMenu() {
  const mac = process.platform === "darwin";
  const tpl = [
    ...(mac ? [{ role: "appMenu" }] : []),
    { label: "Trang", submenu: [
      { label: "Trang chủ", accelerator: "CmdOrCtrl+H", click: () => win && win.loadURL(SITE) },
      { label: "Tải lại", accelerator: "CmdOrCtrl+R", click: () => win && win.webContents.reloadIgnoringCache() },
      { type: "separator" },
      { role: "togglefullscreen", label: "Toàn màn hình" },
      mac ? { role: "close", label: "Đóng" } : { role: "quit", label: "Thoát" },
    ]},
    { role: "editMenu", label: "Chỉnh sửa" },
    { label: "Hiển thị", submenu: [
      { role: "resetZoom", label: "Cỡ chữ mặc định" },
      { role: "zoomIn", label: "Phóng to" },
      { role: "zoomOut", label: "Thu nhỏ" },
    ]},
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(tpl));
}

app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  /* Chặn mọi quyền không cần thiết, chỉ cho âm thanh/toàn màn hình */
  session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(["fullscreen", "notifications"].includes(perm)));
  buildMenu(); create();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) create(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
