# MODÉ — 時尚電商購物網站

完整電商前台 + 後台管理系統，串接**綠界 ECPay** 沙箱金流。

## 線上 Demo（靜態展示版）
- 前台：https://wanchen-info.github.io/fashion-ecommerce/
- 後台：https://wanchen-info.github.io/fashion-ecommerce/dashboard.html

## 本地開發（完整功能含金流）

### 安裝與啟動
```bash
npm install
npm start
```

瀏覽器開啟：
- 前台購物：http://localhost:3000/
- 後台管理：http://localhost:3000/dashboard.html

### 綠界 ECPay 測試付款
| 欄位 | 數值 |
|---|---|
| 信用卡號 | 4311-9522-2222-2222 |
| 到期日 | 任意未過期 (如 12/30) |
| CVV | 任意 3 碼 (如 123) |

> ⚠️ 沙箱環境，**不會真實扣款**

### 折扣碼
| 代碼 | 折扣 |
|---|---|
| `NEW85` | 全館 85 折 |
| `MEMBER10` | 折抵 NT$100 |
| `VIP20` | 全館 8 折 |

## 功能清單

### 前台
- 23 件商品，5 大分類（上衣／洋裝／外套／下身／配件）
- 即時搜尋、分類篩選、價格區間、尺寸篩選
- 購物車（localStorage 持久化）、Wishlist 收藏
- 三步驟結帳 → 綠界金流導頁 → 訂單完成頁
- 折扣碼系統、庫存顯示、骨架屏 loading
- 響應式設計（手機 / 平板 / 桌機）

### 後台
- 即時訂單管理（狀態修改、詳情 Modal、批次操作）
- 真實訂單資料來自 SQLite（測試購物後即時反映）
- 匯出 CSV（支援 Excel 中文）
- 商品庫存管理、低庫存警示
- 營收趨勢圖（7 / 30 / 90 天切換）
- 深色模式、通知中心

## 技術架構
- **後端**：Node.js + Express
- **資料庫**：SQLite（better-sqlite3）
- **金流**：綠界 ECPay 沙箱（CheckMacValue SHA-256）
- **前端**：Vanilla HTML / CSS / JavaScript
