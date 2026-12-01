# Luyện Đề Master — Bản máy tính (Electron)

Cửa sổ app mở https://luyendemaster.vercel.app (giống bản Android). Chạy trên Windows, macOS, Linux.

## Build bằng GitHub (khuyên dùng)
1. Đưa toàn bộ thư mục này lên một repo GitHub (giữ nguyên `.github/workflows/build-desktop.yml` ở gốc repo).
2. Vào tab **Actions → Build desktop → Run workflow**.
3. Chờ xong, tải file ở mục **Artifacts**:
   - Windows: `LuyenDeMaster-1.0.0-win-x64.exe` (bản cài) và bản portable
   - macOS: `.dmg` / `.zip`
   - Linux: `.AppImage` / `.deb`

   Hoặc gắn tag `v1.0.0` rồi push để tự build.

## Build trên máy
```
npm install
npm start          # chạy thử
npm run dist:win   # hoặc dist:mac / dist:linux (mỗi hệ điều hành build trên chính nó)
```
File ra ở thư mục `dist/`.

## Lưu ý
- Web có khóa domain, nên app luôn tải từ `luyendemaster.vercel.app` (cần Internet). Mất mạng sẽ hiện trang "Thử lại".
- Bản macOS chưa ký số: lần đầu mở bấm chuột phải → Open. Windows có thể hiện cảnh báo SmartScreen → "Run anyway".
- Đổi địa chỉ web: sửa `SITE` và `ALLOW` trong `main.js`.
- DevTools bị tắt vì `guard.js` của web sẽ khóa trang nếu phát hiện.
