# 上線設定說明（給 Paul）

開發與測試全程用本機 emulator，不需要真的 Firebase 專案。要讓大家用手機打開，照下面做一次即可，大約 30 分鐘。全部都在免費方案內。

## 1. 把 GitHub repo 改成私人

GitHub → 這個 repo → **Settings** → 最下面 **Danger Zone** → **Change visibility** → **Make private**。

> 舊版 `legacy/index.html` 的歷史紀錄裡有訂位代號；改成私人後只有你看得到。

## 2. 建立 Firebase 專案

1. 到 <https://console.firebase.google.com> → **新增專案**，名稱用通用的，例如 `travel-app-builder`（之後每趟旅程共用同一個專案與網址）。Google Analytics 可以關掉。方案維持 **Spark（免費）**。
2. 專案首頁 → **</>（新增網頁應用程式）** → 取個名字 → **不用**勾 Firebase Hosting（之後由 GitHub Actions 部署）。畫面會出現一段 `firebaseConfig`，先留著。
3. 左側 **Authentication** → **開始使用** → **登入方式** → 啟用 **匿名**。
4. 左側 **Firestore Database** → **建立資料庫** → 地區選 **`asia-east1`（台灣）**（建立後不能改；app 離線優先，機房遠近影響很小，選平常最常在的地方） → 以**正式版模式**開始（規則會由部署自動覆蓋）。
5. 把專案 ID 填進 `.firebaserc` 的 `prod`（取代 `REPLACE-WITH-YOUR-FIREBASE-PROJECT-ID`）。

## 3. 把網頁設定存成 GitHub secrets

GitHub repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**，依 `firebaseConfig` 逐一新增：

| Secret 名稱 | 對應 `firebaseConfig` 欄位 |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |

## 4. 建立服務帳戶金鑰

1. Firebase 主控台 → ⚙️ **專案設定** → **服務帳戶** → **產生新的私密金鑰**，會下載一個 JSON 檔。
2. 把整個 JSON 內容貼成 GitHub secret **`FIREBASE_SERVICE_ACCOUNT`**。
3. 本機另存一份（例如 `~/keys/nz-2027-sa.json`，**不要**放進 repo），第 5 步 seed 會用到。

> 這把金鑰權限很大，外流就等於把整個專案交出去。只放在 GitHub secret 和你自己的電腦。

## 5. 邀請碼與私密資料

每趟旅程一個檔案：`private/<旅程 id>.details.json`（格式見 `private/example.details.json`），放在 repo 裡（repo 是私人的），**每次部署時自動寫進資料庫**，不用另外操作。這些內容不會打包進網頁，要用邀請碼登入後才讀得到。

- `joinCode`：邀請碼，旅程開頭加 2–12 個英數字，例如 `NZ27PP`（大小寫、橫線都不影響）。
- 其他欄位：訂位代號、房東、地址、入住說明等，想改直接跟 Claude 說。

## 6. 第一次部署

把分支合併到 `main` 後，GitHub Actions（`.github/workflows/deploy.yml`）會依序：型別檢查 → 單元測試 → Firestore 規則測試 → 建置 → 部署網站 → 部署 Firestore 規則。完成後網址是 `https://<專案 ID>.web.app`。

開 PR 時會部署到一個 7 天有效的預覽網址，並在 PR 留言貼出連結。

## 7. 邀請朋友

把網址和邀請碼傳到群組。第一次打開需要網路；之後沒訊號也能看行程。

**加到手機主畫面，像 app 一樣開：**

- **iPhone（Safari）**：打開網址 → 下方 **分享** 按鈕 → **加入主畫面**。
- **Android（Chrome）**：打開網址 → 右上 **⋮** → **安裝應用程式**（或「加到主畫面」）。

換身分：「資訊 → 設定 → 切換身分／離開這趟旅程」，再用邀請碼重新加入。

**多趟旅程：** 點畫面最上方的旅程名稱，可以切換已加入的旅程，或「輸入邀請碼加入新旅程」。每趟旅程有自己的邀請碼開頭（例如紐西蘭是 `NZ27-`）。

## 本機開發速查

```bash
npm run dev                 # 只看畫面（不連資料庫）
npm test                    # 單元測試
npm run test:rules          # Firestore 規則測試（需要 Java）
npm run test:e2e            # 建置 + emulator + 手機尺寸冒煙測試
```

連 emulator 開發：一個終端機跑 `npx firebase emulators:start --only firestore,auth`，再 `npm run seed -- --trip nz-2027 --emulator`，另一個跑 `VITE_USE_EMULATOR=1 npm run dev`。
