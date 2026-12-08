# 🛒 POS System – Retail & Cashier Web Application

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-4.5.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.10.1-764ABC?logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Material Tailwind](https://img.shields.io/badge/Material_Tailwind-2.1.4-0284C7)](https://www.material-tailwind.com/)
[![Vitest](https://img.shields.io/badge/Vitest-0.34.6-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)
[![Docker](https://img.shields.io/badge/Docker-Node_20_/_Nginx-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

> Modern, responsive **Point of Sale (POS)** & **Store Management** web application built with **React 18**, **Vite**, **Redux Toolkit**, and **Tailwind CSS**. Features a dedicated **Cashier POS Terminal** (`/pos`) and an administrative **Management Dashboard** (`/dashboard`), realtime WebSocket sync, **VietQR bank transfer** checkout, **BOM recipe management**, **shift settlement**, and **AI Store Assistant**.

---

## 📌 Table of Contents

- [🚀 Overview](#-overview)
- [🖼️ Demo Screenshots](#️-demo-screenshots)
- [✨ Key Features](#-key-features)
- [🛠️ Tech Stack](#️-tech-stack)
- [⚙️ Environment Variables](#️-environment-variables)
- [🚀 Getting Started (Local)](#-getting-started-local)
- [🧪 Tests & Production Build](#-tests--production-build)
- [🐳 Docker & Nginx](#-docker--nginx)
- [🔗 Connected Repositories](#-connected-repositories)

---

## 🚀 Overview

- **Dual-Interface Architecture:** Fast keyboard/touch-friendly POS counter (`/pos`, `F4` quick checkout) separated from executive analytics and inventory management (`/dashboard`).
- **VietQR Dynamic Bank Transfer:** Generates live VietQR codes (`img.vietqr.io`) with exact order total, bank details, and one-click copy for transfer notes.
- **Multi-Terminal Shift Control:** Enforces shift opening/closing per POS terminal (`POS-01`, `POS-02`...), denomination cash counting, and role-based shift history visibility (`ADMIN`/`MANAGE` vs `EMPLOYEE`).
- **CSP-Safe Thermal Receipt Printing:** Prints thermal invoices cleanly without inline scripts, compatible with strict Nginx Content-Security-Policy headers.
- **Resilient Session & Realtime Sync:** Session-isolated auth tokens with automatic Axios refresh queue and STOMP WebSocket client (`posRealtimeService`).

---

## 🖼️ Demo Screenshots 

### 1. Đăng nhập & Khôi phục phiên

<img width="1918" height="962" alt="Screenshot 2026-12-08 233718" src="https://github.com/user-attachments/assets/2cad8297-8062-4f06-aa3b-bf4ec4db1817" />


### 2. Giao diện bán hàng POS (`/pos`)

<img width="1918" height="964" alt="Screenshot 2026-12-08 234431" src="https://github.com/user-attachments/assets/e6e49aa6-e631-450e-8a48-8087ae04f58d" />


### 3. Màn hình Thanh toán & Quét mã VietQR (`/pos/payment`)

<img width="1911" height="960" alt="Screenshot 2026-12-08 234537" src="https://github.com/user-attachments/assets/c9417b0e-9f62-4052-9e8b-81930300caf6" />

### 4. Hóa đơn in nhiệt & In lại hóa đơn (`ReprintPos`)

<img width="1919" height="964" alt="Screenshot 2026-12-08 234715" src="https://github.com/user-attachments/assets/bac9bcdf-9fc0-4916-acea-5fa5d2b7a3a9" />


### 5. Kết toán ca & Lịch sử kết toán (`SettlementPos` / `ShiftHistory`)

<img width="1915" height="960" alt="Screenshot 2026-12-08 234617" src="https://github.com/user-attachments/assets/6c59d4c6-4df6-4fca-9e9f-9dad9ac07cbd" />

### 6. Dashboard Doanh thu & Thống kê (`/dashboard/home`)

<img width="1910" height="1736" alt="screencapture-localhost-5173-dashboard-home-2026-12-08-23_51_41" src="https://github.com/user-attachments/assets/8be5ec29-f86d-41c7-8592-f606e6fb4008" />


### 7. Quản lý Sản phẩm & Công thức pha chế BOM (`/dashboard/products`)

<img width="1919" height="966" alt="image" src="https://github.com/user-attachments/assets/99bb7141-8e12-45a5-abcf-8dbef9e172d4" />

### 8. Nhập kho NCC & Đề xuất đặt hàng tự động (`/dashboard/import-orders`)

<img width="1919" height="960" alt="Screenshot 2026-12-08 234939" src="https://github.com/user-attachments/assets/ef94354f-3605-4b41-8df9-8d126a9391ef" />
<img width="1918" height="962" alt="Screenshot 2026-12-08 234924" src="https://github.com/user-attachments/assets/6c4564a4-20ef-4053-b744-2e81a8a5888c" />
<img width="1916" height="961" alt="Screenshot 2026-12-08 234810" src="https://github.com/user-attachments/assets/475d57dd-3f68-4d2b-a186-7cff9f0476fa" />


### 9. Trợ lý AI cửa hàng (`/dashboard/ai-assistant`)

<img width="1913" height="965" alt="Screenshot 2026-12-08 235208" src="https://github.com/user-attachments/assets/b5dab985-aa43-484d-a33a-b7160e43621b" />


---

## ✨ Key Features

- **POS Counter & Checkout:** Category filtering, barcode/name search, hold/resume orders, customer loyalty lookup & point redemption, voucher/discount selection, Cash calculator, **VietQR Bank Transfer (`BankQrPaymentBox`)**, MoMo, and Card checkout.
- **Shift & Cash Drawer:** Open shift modal, denomination counting (`500k` down to `1k`), overage/shortage audit, shift handover report, and receipt reprint/refund modals.
- **Back-Office Dashboard:** Revenue charts (ApexCharts), order history & detail inspection, product & BOM recipe editor, supplier management, import receiving, audit logs, user & customer management, and AI Assistant chat.

---

## 🛠️ Tech Stack

- **Framework:** React `18.2.0`, Vite `4.5.0`, React Router `6.17.0`
- **State & Networking:** Redux Toolkit `2.10.1`, Axios `1.13.5`
- **UI & Charts:** Tailwind CSS `3.3.4`, Material Tailwind `2.1.4`, Heroicons `2.0.18`, ApexCharts `3.44.0`
- **Testing:** Vitest `0.34.6`

---

## ⚙️ Environment Variables

Create `frontend/.env` (or copy from `frontend/.env.example`):

```env
VITE_API_BASE_URL=http://localhost:8080/backend
VITE_VIETQR_BANK_ID=VCB
VITE_VIETQR_ACCOUNT_NO=9366415525
VITE_VIETQR_ACCOUNT_NAME=
```

---

## 🚀 Getting Started (Local)

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`.

---

## 🧪 Tests & Production Build

```bash
cd frontend
npx vitest run
npm run build
```

---

## 🐳 Docker & Nginx

Multi-stage build in `frontend/Dockerfile` (`node:20-alpine` build → `nginx:alpine` static serving):

```bash
docker build -t pos-frontend:latest ./frontend
```

---

## 🔗 Connected Repositories

- **Frontend:** [Interface-Frontend-Pos](https://github.com/TranVanDang811/Interface-Frontend-Pos)
- **Backend:** [StorePosSystem](https://github.com/TranVanDang811/StorePosSystem)
