# 日本旅行日語 / 일본 여행 일본어

雙語旅遊日語 PWA，使用原生 JavaScript、CSS 和瀏覽器 API，無需安裝 npm 套件。

## 在電腦開啟

在這個資料夾執行：

```powershell
npm start
```

伺服器會顯示可開啟的 `http://localhost:埠號/`。若預設埠已被使用，會自動嘗試下一個埠。伺服器綁定區域網路介面，方便同一 Wi-Fi 的手機連線。

## 在 Android 開啟

1. 電腦和手機連上同一個 Wi-Fi。
2. 在電腦執行 `ipconfig`，找目前 Wi-Fi 網路介面的 IPv4 位址。
3. 在 Android Chrome 開啟 `http://電腦IPv4位址:埠號/`。

區網 HTTP 可供手機瀏覽，但 Android Chrome 只會在 HTTPS 或 localhost 啟用 Service Worker 和完整 PWA 安裝。要在手機安裝並離線使用，請將這個靜態專案部署到 HTTPS 網站。

## GitHub Pages

此專案支援以 GitHub Pages 專案路徑部署。推送到 `main` 後，`.github/workflows/pages.yml` 會自動部署靜態網站；部署完成後，網址格式為 `https://<帳號>.github.io/<儲存庫名稱>/`。

## 驗證

```powershell
npm test
```

資料檢查會驗證句子數、原句唯一性、十個分類、必填翻譯欄位、假名、八段對話、快速句及 PWA 離線快取資源。
