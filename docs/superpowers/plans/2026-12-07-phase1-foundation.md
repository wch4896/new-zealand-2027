# 旅伴 App 第 1 階段：基礎與實用功能 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把舊的單檔網頁重寫成資料驅動、可安裝、離線可用的 PWA，完成「今天／行程／資訊」三大實用畫面、邀請碼加入流程、私密資料與天候備援狀態同步。

**Architecture:** Vite + Preact + TypeScript 單頁 app，hash 路由。旅程內容是 `src/trips/nz-2027/` 下的型別化資料檔；互動與私密資料在 Firestore（離線持久化）。純邏輯（紐西蘭時間、天候狀態解析、路線示意圖）放 `src/lib/` 與各 feature 的純函式檔，用 Vitest 測；安全規則用 Firestore Emulator 測；整體用 Playwright 冒煙測。

**Tech Stack:** Node 22、Vite 8、Preact 11、TypeScript、Vitest 5 + @testing-library/preact + jsdom、Firebase JS SDK 13（Firestore、Auth）、firebase-tools 15（Emulator、Hosting）、@firebase/rules-unit-testing 6、vite-plugin-pwa 2、Leaflet 1.9、Playwright（環境已預裝，不要再 install）。

**Spec:** `docs/superpowers/specs/2026-12-07-trip-companion-app-design.md`（本計畫只涵蓋 spec §11 的第 1 階段；第 2～4 階段另寫計畫）

## Global Constraints

- 介面語言：繁體中文（zh-TW）。程式識別字用英文。
- 時區：所有日期／時間判斷一律以 `Pacific/Auckland` 計算，不可依賴裝置時區。2027-04-04 03:00 夏令時間結束（NZDT +13 → NZST +12）。
- 旅程日期：2027-03-26（D1）～ 2027-04-05（D11）。
- 成員（memberId → 顯示名）：`paul` Paul、`misky` Misky、`mason` Mason、`mickey` Mickey、`charlie` Charlie。管理者：`paul`。
- 內容來源：`private/notion-nz-2027.txt`（使用者 Notion「最終版行程表」的文字匯出，不進 git）為準；舊頁面已移到 `legacy/index.html`，只當參考（座標、餐廳、自駕規則、緊急電話）。
- 私密內容（訂位代號、住宿詳細地址、房東、入住說明、活動訂位編號）**絕不可**出現在 `src/` 或任何會被打包的檔案中；只能在 `private/<tripId>.details.json`（gitignored）與 Firestore `trips/{tripId}/private/details`。
- 地圖圖磚：OpenStreetMap 系（`https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png` 或 `https://tile.openstreetmap.org/{z}/{x}/{y}.png`），附 attribution；不可使用 Google 圖磚網址；不預抓圖磚。
- 字型：使用系統字型堆疊（`-apple-system, "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif`），不載入網路字型（離線一致、省流量；建置者判斷）。
- 主色：深藍 `#002B49`、橘 `#FF9000`；全部顏色、圓角、陰影透過 `src/styles/tokens.css` 的 CSS 變數，不使用 inline style 與 `!important`。
- 觸控目標最小 44×44 px；尊重 `prefers-reduced-motion` 與 `prefers-color-scheme: dark`。
- 不新增任何每月付費服務；Firebase 維持 Spark 免費方案。
- 已刪除、不可加回的功能：每日臥底、糗事布告欄、懸賞單、反應、景點問答、羊群計數、排行榜。

## Review Focus

1. **手機時區還是台灣／新加坡時間**（剛落地沒切時區）→「今天」仍要顯示紐西蘭的第幾天。測試：Vitest 以 `TZ=Asia/Taipei` 執行（Task 1 設定），Task 2 的 `tripPhase` 測試在此時區下通過。
2. **第一次開啟就沒網路**（還沒加入）→ 加入畫面明確說「第一次加入需要網路」，按鈕不會無限轉圈。測試：Task 5 `JoinView` 在 `navigator.onLine=false` 時顯示該訊息且按鈕 disabled。
3. **私密資料尚未 seed 或讀取失敗** → 資訊頁顯示「私密資料尚未載入」，其餘內容正常。測試：Task 9 `usePrivateDetails` 回傳 `{status:'missing'}` 時 `InfoView` 顯示該文字。
4. **天候狀態指到不存在的時段**（資料改過、舊狀態殘留）→ 退回預設時段，不崩潰。測試：Task 7 `resolveActivity` 對未知 `slotId` 的測試。
5. **D11 返程日與旅程結束後** → 沒有住宿、晚上已登機；今天頁不可顯示「當晚住宿」空卡，結束後顯示「旅程已結束」。測試：Task 8 `selectToday` 對 D11 與 2027-04-06 的測試。

---

## File Structure

```
index.html                      # 新的 Vite 入口
legacy/index.html               # 舊頁面（git mv，參考用）
package.json  tsconfig.json  vite.config.ts  vitest.config.ts  playwright.config.ts
firebase.json  firestore.rules  firestore.indexes.json  .firebaserc
.github/workflows/deploy.yml
public/icons/icon.svg           # PWA 圖示來源
scripts/seed.ts                 # 以 firebase-admin 寫入 trip 文件、joinCode、私密內容
private/example.details.json    # 私密內容格式範例（假資料，進 git）
src/
  main.tsx  app.tsx  router.ts
  styles/tokens.css  styles/base.css
  lib/nzTime.ts                 # 紐西蘭時間與旅程階段
  lib/firebase.ts               # 初始化（離線持久化）、auth、db
  lib/session.ts                # 本機儲存的 tripId / memberId；邀請碼解析
  lib/useOnline.ts
  trips/types.ts                # 共用旅程型別
  trips/registry.ts             # 邀請碼前綴 → 旅程
  trips/validate.ts             # 旅程資料一致性檢查
  trips/nz-2027/index.ts  days.ts  places.ts  stays.ts  activities.ts  info.ts
  components/BottomNav.tsx  OfflineBanner.tsx  Tag.tsx  Sheet.tsx
  features/join/JoinView.tsx  joinTrip.ts
  features/itinerary/ItineraryView.tsx  DayView.tsx  PlaceCard.tsx  PlaceDetail.tsx
  features/activity/resolveActivity.ts  useActivityStatus.ts  ActivityStatusControl.tsx
  features/today/selectToday.ts  TodayView.tsx
  features/info/InfoView.tsx  usePrivateDetails.ts
  features/route/routeDiagram.ts  RouteDiagram.tsx  RouteMap.tsx
  features/us/UsPlaceholder.tsx # 第 2/3 階段前的占位頁
tests/unit/*.test.ts(x)  tests/rules/firestore.rules.test.ts  tests/e2e/smoke.spec.ts
```

---

### Task 1: 專案骨架

**Files:**
- Move: `index.html` → `legacy/index.html`（`git mv`）
- Create: `index.html`、`package.json`、`tsconfig.json`、`vite.config.ts`、`vitest.config.ts`、`src/main.tsx`、`src/app.tsx`、`src/styles/tokens.css`、`src/styles/base.css`、`tests/unit/app.test.tsx`
- `.gitignore` 已存在（含 `private/`、`!private/example.details.json`、`node_modules/`、`dist/`），保留。

**Interfaces:**
- Produces: `App` 元件（`src/app.tsx`，default export 以外用 named export `App`）；npm scripts：`dev`、`build`、`preview`、`test`（vitest run）、`test:rules`、`test:e2e`、`typecheck`（`tsc --noEmit`）。

- [ ] **Step 1: 建立骨架**：`npm init`，安裝 `preact`、`vite`、`@preact/preset-vite`、`typescript`、`vitest`、`jsdom`、`@testing-library/preact`。`tsconfig` 使用 `"jsx": "react-jsx"`、`"jsxImportSource": "preact"`、`strict: true`。`vitest.config.ts`：`environment: 'jsdom'`，並在 config 檔最上方設定 `process.env.TZ = 'Asia/Taipei'`（Review Focus #1）。`index.html` 設 `lang="zh-TW"`、viewport 含 `viewport-fit=cover`、`theme-color #002B49`。
- [ ] **Step 2: 寫失敗測試** `tests/unit/app.test.tsx`：

```tsx
import { render, screen } from '@testing-library/preact';
import { App } from '../../src/app';
test('renders app shell', () => {
  render(<App />);
  expect(screen.getByRole('main')).toBeTruthy();
});
test('vitest runs in a non-NZ timezone', () => {
  expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe('Asia/Taipei');
});
```

- [ ] **Step 3: 執行** `npm test`，預期 FAIL（找不到 `../../src/app`）。
- [ ] **Step 4: 實作** `App`：回傳 `<main>` 外殼；`tokens.css` 定義 `--color-navy:#002B49`、`--color-orange:#FF9000`、背景／文字／邊框、`--radius-*`、`--space-*`、深色模式覆寫；`base.css` 放 reset、系統字型堆疊、`prefers-reduced-motion` 全域關閉動畫。
- [ ] **Step 5: 驗證** `npm test` PASS、`npm run typecheck` 無錯、`npm run build` 成功。
- [ ] **Step 6: Commit** `chore: scaffold Vite + Preact app, move old page to legacy/`

---

### Task 2: 紐西蘭時間與旅程階段

**Files:**
- Create: `src/lib/nzTime.ts`、`tests/unit/nzTime.test.ts`

**Interfaces:**
- Produces:
  - `type DayId = \`d${number}\``（放在 `src/trips/types.ts`，本 task 先建立該檔並只放 `DayId`；Task 3 補齊）
  - `zonedDate(now: Date, timeZone: string): string` → `'YYYY-MM-DD'`
  - `zonedTime(now: Date, timeZone: string): string` → `'HH:mm'`（24 小時制）
  - `isAtOrAfter(now: Date, timeZone: string, date: string, time: string): boolean`
  - `type TripPhase = { phase: 'before'; daysToGo: number } | { phase: 'during'; dayId: DayId; dayNumber: number } | { phase: 'after' }`
  - `tripPhase(trip: { timeZone: string; startDate: string; endDate: string }, now: Date): TripPhase`

- [ ] **Step 1: 寫失敗測試**（以 `Intl.DateTimeFormat(..., { timeZone })` 計算，不得手算 offset）：

```ts
const trip = { timeZone: 'Pacific/Auckland', startDate: '2027-03-26', endDate: '2027-04-05' };
test('NZ midnight on day 1 (NZDT +13)', () => {
  expect(zonedDate(new Date('2027-03-25T11:00:00Z'), 'Pacific/Auckland')).toBe('2027-03-26');
  expect(tripPhase(trip, new Date('2027-03-25T11:00:00Z'))).toEqual({ phase: 'during', dayId: 'd1', dayNumber: 1 });
});
test('one minute before NZ midnight is still before the trip', () => {
  expect(tripPhase(trip, new Date('2027-03-25T10:59:00Z'))).toEqual({ phase: 'before', daysToGo: 1 });
});
test('countdown', () => {
  expect(tripPhase(trip, new Date('2027-03-19T12:00:00Z'))).toEqual({ phase: 'before', daysToGo: 6 });
});
test('DST end: 02:59 NZDT then 02:00 NZST, both day 10', () => {
  expect(zonedTime(new Date('2027-04-03T13:59:00Z'), 'Pacific/Auckland')).toBe('02:59');
  expect(zonedTime(new Date('2027-04-03T14:00:00Z'), 'Pacific/Auckland')).toBe('02:00');
  expect(tripPhase(trip, new Date('2027-04-03T14:00:00Z'))).toMatchObject({ dayId: 'd10' });
});
test('last day and after', () => {
  expect(tripPhase(trip, new Date('2027-04-05T11:59:00Z'))).toMatchObject({ dayId: 'd11' }); // 23:59 NZST
  expect(tripPhase(trip, new Date('2027-04-05T12:00:00Z'))).toEqual({ phase: 'after' });
});
test('isAtOrAfter compares in trip time zone', () => {
  expect(isAtOrAfter(new Date('2027-04-04T08:00:00Z'), 'Pacific/Auckland', '2027-04-04', '20:00')).toBe(true);  // 20:00 NZST
  expect(isAtOrAfter(new Date('2027-04-04T07:59:00Z'), 'Pacific/Auckland', '2027-04-04', '20:00')).toBe(false);
});
```

- [ ] **Step 2: 執行** `npx vitest run tests/unit/nzTime.test.ts`，預期 FAIL。
- [ ] **Step 3: 實作**：`zonedDate`／`zonedTime` 用 `Intl.DateTimeFormat('en-CA', { timeZone, ... }).formatToParts`；`isAtOrAfter` 比較 `zonedDate+zonedTime` 字串；`tripPhase` 以日期字串差（UTC 日曆差）計算 dayNumber 與 daysToGo。
- [ ] **Step 4: 驗證** PASS（在 `TZ=Asia/Taipei` 下）。
- [ ] **Step 5: Commit** `feat: NZ time and trip phase helpers`

---

### Task 3: 旅程型別、資料檢查與 nz-2027 內容

**Files:**
- Modify: `src/trips/types.ts`
- Create: `src/trips/validate.ts`、`src/trips/registry.ts`、`src/trips/nz-2027/{index,days,places,stays,activities,info}.ts`、`tests/unit/tripData.test.ts`

**Interfaces:**
- Produces（`src/trips/types.ts`）:

```ts
export type MemberId = string; export type PlaceId = string; export type ActivityId = string; export type StayId = string;
export type RegionId = 'chc' | 'westcoast' | 'glacier' | 'wanaka' | 'teanau' | 'queenstown' | 'mtcook' | 'tekapo';
export type Currency = 'NZD' | 'TWD' | 'SGD';
export interface Member { id: MemberId; name: string; emoji: string; color: string }
export interface PlaceImage { src: string; author: string; license: string; sourceUrl: string }
export interface Menu { mustTry: string[]; priceRange?: string; menuUrl?: string; hoursNote?: string }
export interface Place {
  id: PlaceId; kind: 'spot' | 'food' | 'stay' | 'transport' | 'shop';
  name: string; nameEn: string; region: RegionId; lat: number; lng: number; mapsQuery: string;
  summary?: string; highlights?: string[]; funFact?: string; longIntro?: string;
  images?: PlaceImage[]; menu?: Menu; weatherUrl?: string;
}
export interface ActivitySlot { id: string; dayId: DayId; time: string; label: string; provider?: string }
export interface Activity { id: ActivityId; name: string; placeId: PlaceId; weatherDependent: boolean; slots: ActivitySlot[]; participants?: MemberId[]; tentative?: boolean }
export interface DayItem { time?: string; label: string; placeId?: PlaceId; activityId?: ActivityId; tentative?: boolean; participants?: MemberId[]; note?: string }
export interface Day {
  id: DayId; date: string; title: string; driveHours?: number; driveKm?: number; weatherUrl?: string;
  items: DayItem[]; backups: PlaceId[]; food: PlaceId[]; stayId?: StayId; routeStops: PlaceId[]; diaryCloseTime?: string;
}
export interface Stay { id: StayId; placeId: PlaceId; city: string; dayIds: DayId[]; checkIn: string; checkOut: string; platform: string; bedrooms?: number; status: 'booked' | 'pending' }
export interface FlightLeg { flightNo: string; from: string; to: string; depart: string; arrive: string; note?: string }
export interface FlightGroup { id: string; label: string; memberIds: MemberId[]; outbound: FlightLeg[]; inbound: FlightLeg[]; baggage: string }
export interface CarRental { company: string; model: string; pickup: string; dropoff: string; placeId: PlaceId; insurance: string; documents: string }
export interface EmergencyContact { label: string; phone: string; note: string }
export interface Trip {
  id: string; title: string; timeZone: string; startDate: string; endDate: string; invitePrefix: string;
  currencies: Currency[]; members: Member[]; days: Day[];
  places: Record<PlaceId, Place>; stays: Record<StayId, Stay>; activities: Record<ActivityId, Activity>;
  flights: FlightGroup[]; car: CarRental; drivingRules: string[]; emergency: EmergencyContact[];
}
```
- `validateTrip(trip: Trip): string[]`（回傳錯誤訊息陣列，空陣列代表通過）
- `registry.ts`：`getTrip(tripId: string): Trip | undefined`、`tripIdForInvitePrefix(prefix: string): string | undefined`
- `src/trips/nz-2027/index.ts`：`export const nz2027: Trip`（`id: 'nz-2027'`、`invitePrefix: 'NZ27'`、`currencies: ['NZD','TWD','SGD']`）

- [ ] **Step 1: 寫失敗測試** `tests/unit/tripData.test.ts`：

```ts
test('nz-2027 passes validation', () => expect(validateTrip(nz2027)).toEqual([]));
test('11 days, d1..d11, consecutive dates from 2027-03-26', () => {
  expect(nz2027.days.map(d => d.id)).toEqual(['d1','d2','d3','d4','d5','d6','d7','d8','d9','d10','d11']);
  expect(nz2027.days[0].date).toBe('2027-03-26'); expect(nz2027.days[10].date).toBe('2027-04-05');
});
test('stays follow Notion final itinerary', () => {
  const city = (d: string) => nz2027.stays[nz2027.days.find(x => x.id === d)!.stayId!].city;
  expect(['d1','d2','d3','d4','d5','d6','d7','d8','d9','d10'].map(city))
    .toEqual(['Hokitika','Franz Josef','Albert Town','Albert Town','Te Anau','Queenstown','Queenstown','Queenstown','Twizel','Fairlie']);
  expect(nz2027.days[10].stayId).toBeUndefined();
});
test('validateTrip catches broken references', () => {
  const broken = { ...nz2027, days: [{ ...nz2027.days[0], food: ['no-such-place'] }, ...nz2027.days.slice(1)] };
  expect(validateTrip(broken)).toContain('d1.food references unknown place no-such-place');
});
test('no private fields leak into bundled data', () => {
  const json = JSON.stringify(nz2027);
  for (const secret of ['JSJBLH', 'DEEN727', 'Melissa', 'Virginia', 'Kathryn', 'Dale']) expect(json).not.toContain(secret);
});
test('invite prefix maps to trip', () => expect(tripIdForInvitePrefix('NZ27')).toBe('nz-2027'));
```

- [ ] **Step 2: 執行**，預期 FAIL。
- [ ] **Step 3: 實作 `validateTrip`**：檢查 id 唯一、所有 `placeId`／`stayId`／`activityId`／`participants`／`slot.dayId` 參照存在、時間字串符合 `HH:mm`、`days` 日期連續、每個 stay 的 `dayIds` 與 `days[].stayId` 一致。錯誤訊息格式：`'<dayId>.<field> references unknown <kind> <id>'`。
- [ ] **Step 4: 轉錄內容**（依 `private/notion-nz-2027.txt` 的「最終版行程表」與「預計體驗行程總表」）：
  - 每天的 `items` 依 Notion 時序；座標可參考 `legacy/index.html` 地圖段落與各地點常識座標。
  - `activities`：冰川直升機健行（`weatherDependent:true`，6 個 slot：D2 PM、D3 AM、D3 PM、D9 PM（Tasman）、D10 AM（Tasman），以 Notion 為準）、跳傘（6 slot：D3 PM、D4 AM、D4 PM、D5 AM、D8 AM、D8 PM；`participants` 依 Notion 投票欄，無法判斷時留全員並在 commit 訊息註記）、觀星（D9 晚、D10 晚）、Dart River Funyak（D7，非天候）、米佛峽灣遊船（D6，`tentative:true`）、蒂阿瑙螢火蟲洞（D5 晚，`tentative:true`）、Skyline & Luge（D8）。
  - `stays`：D10 為 Fairlie（`status:'booked'`）。只放城市、入住退房時間、平台、臥室數；**不放**地址、房東、價格、訂位代號。
  - `food`：從 `legacy/index.html` 的餐廳卡片轉入 `Place{kind:'food', menu:{mustTry,...}}`，依地區掛到對應天；餐廳評分數字不轉入（來源無法查證）。
  - `flights`：使用者確認前，先建一個 `FlightGroup`（`id:'sin'`、新加坡出發：NZ063 SIN 00:30 → CHC 15:25（3/26）；回程 NZ574 CHC 20:10 → AKL、NZ282 AKL → SIN 06:45+1（4/6））並以全員為 `memberIds`；台灣出發組待使用者提供後補上（見本計畫結尾「待使用者提供」）。
  - `drivingRules`、`emergency`：自 `legacy/index.html` 轉入（111、105、駐紐代表處兩支、外交部急難專線）。
  - `summary`／`highlights`／`funFact` 本階段可留空（第 4 階段補）。
- [ ] **Step 5: 驗證** `npm test` PASS。
- [ ] **Step 6: Commit** `feat: typed trip data for nz-2027 from Notion final itinerary`

---

### Task 4: Firebase 設定與安全規則

**Files:**
- Create: `firebase.json`、`.firebaserc`（project 先填 `"demo-nz-2027"` 供 emulator）、`firestore.rules`、`firestore.indexes.json`、`src/lib/firebase.ts`、`tests/rules/firestore.rules.test.ts`
- Modify: `package.json`（`test:rules`: `firebase emulators:exec --only firestore --project demo-nz-2027 "vitest run tests/rules"`；一般 `test` 排除 `tests/rules`）

**Interfaces:**
- Produces（`src/lib/firebase.ts`）：`getDb(): Firestore`、`getAuthClient(): Auth`、`ensureSignedIn(): Promise<string /* uid */>`。初始化使用 `initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })`；設定從 `import.meta.env.VITE_FIREBASE_*` 讀取；`import.meta.env.VITE_USE_EMULATOR === '1'` 時連 emulator（Firestore 8080、Auth 9099）。
- 資料文件（規則依此）：
  - `trips/{tripId}`：`{ memberIds: string[], adminMemberIds: string[] }`（seed 寫入，client 唯讀）
  - `trips/{tripId}/private/joinCode`：`{ code }`（client 不可讀寫）
  - `trips/{tripId}/private/details`：私密內容（成員可讀，client 不可寫）
  - `trips/{tripId}/members/{uid}`：`{ memberId, code, joinedAt }`
  - `trips/{tripId}/activityStatus/{activityId}`：`{ status: 'booked'|'rescheduled'|'done'|'cancelled', slotId?: string, note?: string, updatedBy: memberId, updatedAt: serverTimestamp }`

- [ ] **Step 1: 寫失敗的規則測試**（`@firebase/rules-unit-testing`；`beforeEach` 以 `withSecurityRulesDisabled` seed：trip 文件 `memberIds` 五人、`adminMemberIds:['paul']`、`joinCode:{code:'NZ27-KIWI'}`、`details:{pnr:'X'}`）：
  - `join succeeds with correct code`：uid `u1` 建立 `members/u1` `{memberId:'paul', code:'NZ27-KIWI', joinedAt: serverTimestamp()}` → 成功
  - `join fails with wrong code`、`join fails for unknown memberId 'bob'`、`cannot create member doc for another uid`、`member doc cannot be updated after creation`
  - `non-member cannot read details`；`member can read details`；`member cannot write details`；`nobody can read joinCode`
  - `member can set activity status with own memberId as updatedBy`；`cannot set updatedBy to another member`；`status must be one of the four values`；`non-member cannot write activity status`
  - `member cannot write trip doc`
- [ ] **Step 2: 執行** `npm run test:rules`，預期 FAIL（規則尚未撰寫，預設拒絕使「成功」案例失敗）。
- [ ] **Step 3: 撰寫 `firestore.rules`**：helper `isMember(tripId)` = `exists(.../members/$(request.auth.uid))`；`myMemberId(tripId)` = `get(...).data.memberId`。members create 條件：`request.auth.uid == uid`、`request.resource.data.code == get(.../private/joinCode).data.code`、`request.resource.data.memberId in get(/trips/$(tripId)).data.memberIds`、只含 `memberId, code, joinedAt` 三個欄位。其他路徑依上列測試。所有未列出的路徑預設拒絕。
- [ ] **Step 4: 驗證** `npm run test:rules` 全部 PASS。
- [ ] **Step 5: Commit** `feat: Firebase client setup and Firestore security rules`

---

### Task 5: 加入流程與本機身分

**Files:**
- Create: `src/lib/session.ts`、`src/features/join/joinTrip.ts`、`src/features/join/JoinView.tsx`、`src/lib/useOnline.ts`、`tests/unit/session.test.ts`、`tests/unit/JoinView.test.tsx`
- Modify: `src/app.tsx`（未加入時顯示 `JoinView`，含首次開場動畫；已加入時顯示主畫面）

**Interfaces:**
- Consumes: `ensureSignedIn`、`getDb`（Task 4）；`tripIdForInvitePrefix`、`getTrip`（Task 3）
- Produces:
  - `parseInviteCode(input: string): { tripId: string; code: string } | null`：去空白、轉大寫，格式 `<PREFIX>-<4~12 個英數字>`，前綴需能對應旅程。
  - `type Session = { tripId: string; memberId: MemberId; uid: string }`；`loadSession(): Session | null`；`saveSession(s: Session): void`；`clearSession(): void`（localStorage key `tripmate.session.v1`）
  - `joinTrip(code: string, memberId: MemberId): Promise<Session>`：簽入匿名帳號後建立 `members/{uid}`；錯誤以 `JoinError` 拋出，`kind: 'bad-code' | 'offline' | 'unknown'`。
  - `useOnline(): boolean`（監聽 `online`／`offline` 事件）
  - `useSession(): [Session | null, (s: Session | null) => void]`

- [ ] **Step 1: 寫失敗測試**：
  - `parseInviteCode(' nz27-kiwi ')` → `{ tripId: 'nz-2027', code: 'NZ27-KIWI' }`；`parseInviteCode('XX99-KIWI')` → `null`；`parseInviteCode('NZ27')` → `null`
  - `saveSession` 後 `loadSession` 取回相同物件；localStorage 內容損毀（非 JSON）時 `loadSession()` 回 `null`
  - `JoinView`：`navigator.onLine=false` 時顯示「第一次加入需要網路」且「加入」按鈕 disabled（Review Focus #2）
  - `JoinView`：輸入有效碼後出現 5 位成員選項（Paul、Misky、Mason、Mickey、Charlie）；`joinTrip` 被 mock 為拋出 `bad-code` 時顯示「邀請碼不正確」
- [ ] **Step 2: 執行**，預期 FAIL。
- [ ] **Step 3: 實作**。`JoinView` 流程：輸入邀請碼 →（解析成功）選「我是誰」→ 呼叫 `joinTrip` → `saveSession`。Firestore 寫入因權限被拒時映射為 `bad-code`。開場動畫沿用舊頁面的「山＋橘色車」意象，以 CSS 動畫實作，尊重 reduced motion。設定頁（Task 9）的「切換身分」呼叫 `clearSession`。
- [ ] **Step 4: 驗證** `npm test` PASS。
- [ ] **Step 5: Commit** `feat: invite-code join flow and local session`

---

### Task 6: App 外殼、路由與共用元件

**Files:**
- Create: `src/router.ts`、`src/components/{BottomNav,OfflineBanner,Tag,Sheet}.tsx`、`src/features/us/UsPlaceholder.tsx`、`tests/unit/router.test.ts`
- Modify: `src/app.tsx`

**Interfaces:**
- Produces:
  - `type Route = { tab: 'today' } | { tab: 'itinerary'; dayId?: DayId } | { tab: 'us' } | { tab: 'info' } | { tab: 'place'; placeId: PlaceId }`
  - `parseHash(hash: string): Route`、`toHash(r: Route): string`、`useRoute(): [Route, (r: Route) => void]`
  - 路由格式：`#/today`、`#/itinerary/d3`、`#/us`、`#/info`、`#/place/<placeId>`；無法辨識 → `{tab:'today'}`
  - `BottomNav`：4 個分頁「今天／行程／我們／資訊」，`aria-current` 標示目前分頁
  - `OfflineBanner`：`useOnline()` 為 false 時顯示「離線中，資料會在連線後同步」；接受 `pendingWrites: number` prop，>0 時附加「（N 筆待同步）」
  - `Tag`：`variant: 'tentative' | 'participants' | 'status' | 'region'`
  - `Sheet`：底部彈出面板（給 PlaceDetail 與狀態更新用），可用 Esc／點背景關閉
  - `UsPlaceholder`：顯示「分帳、郵戳、接龍日記即將登場」

- [ ] **Step 1: 寫失敗測試**：`parseHash('#/itinerary/d3')` → `{tab:'itinerary', dayId:'d3'}`；`parseHash('#/garbage')` → `{tab:'today'}`；`parseHash('')` → `{tab:'today'}`；`toHash(parseHash(x)) === x` 對每個合法格式成立。
- [ ] **Step 2: 執行**，預期 FAIL。
- [ ] **Step 3: 實作**，`app.tsx` 依 route 渲染各 view（今天、行程、資訊此時可先為空殼），底部導覽固定並處理 `safe-area-inset-bottom`。
- [ ] **Step 4: 驗證** PASS、`npm run build` 成功。
- [ ] **Step 5: Commit** `feat: app shell, hash router, bottom nav, offline banner`

---

### Task 7: 天候備援狀態

**Files:**
- Create: `src/features/activity/resolveActivity.ts`、`useActivityStatus.ts`、`ActivityStatusControl.tsx`、`tests/unit/resolveActivity.test.ts`

**Interfaces:**
- Consumes: `Activity`、`ActivitySlot`（Task 3）；`getDb`（Task 4）；`Sheet`（Task 6）
- Produces:
  - `type ActivityStatusDoc = { status: 'booked' | 'rescheduled' | 'done' | 'cancelled'; slotId?: string; note?: string; updatedBy: MemberId; updatedAt: Date }`
  - `type SlotState = 'active' | 'superseded' | 'standby' | 'done' | 'cancelled' | 'unneeded'`
  - `resolveActivity(activity: Activity, status?: ActivityStatusDoc): { activeSlotId: string; slotStates: Record<string, SlotState>; status: ActivityStatusDoc['status'] }`
  - `useActivityStatuses(tripId: string): { statuses: Record<ActivityId, ActivityStatusDoc>; pendingWrites: number }`（`onSnapshot` + `includeMetadataChanges`，`pendingWrites` = 有 `hasPendingWrites` 的文件數）
  - `setActivityStatus(tripId: string, activityId: ActivityId, next: Omit<ActivityStatusDoc, 'updatedAt'>): Promise<void>`（`setDoc`，`updatedAt: serverTimestamp()`）
  - `ActivityStatusControl`：顯示目前狀態、最後更新者與時間；按鈕「完成」「停飛改期」（選後續時段＋備註）「取消」「還原為已預訂」。任何成員可操作。

- [ ] **Step 1: 寫失敗測試**（以 6 個 slot `s1..s6` 的 activity）：
  - 無狀態 → `activeSlotId:'s1'`、`s1:'active'`、`s2..s6:'standby'`、`status:'booked'`
  - `{status:'rescheduled', slotId:'s3'}` → `s1,s2:'superseded'`、`s3:'active'`、`s4..s6:'standby'`
  - `{status:'done', slotId:'s3'}` → `s3:'done'`、`s4..s6:'unneeded'`、`s1,s2:'superseded'`
  - `{status:'cancelled'}` → 所有 slot `'cancelled'`
  - `{status:'rescheduled', slotId:'nope'}` → 退回 `s1` 為 active（Review Focus #4）
- [ ] **Step 2: 執行**，預期 FAIL。
- [ ] **Step 3: 實作**。兩支手機同時更新時以 Firestore 最後寫入為準；UI 永遠顯示 `updatedBy` 與時間，讓大家知道最新是誰改的（Review Focus 相關）。
- [ ] **Step 4: 驗證** PASS。
- [ ] **Step 5: Commit** `feat: weather-backup activity status`

---

### Task 8: 行程與今天頁

**Files:**
- Create: `src/features/itinerary/{ItineraryView,DayView,PlaceCard,PlaceDetail}.tsx`、`src/features/today/selectToday.ts`、`src/features/today/TodayView.tsx`、`tests/unit/selectToday.test.ts`、`tests/unit/DayView.test.tsx`

**Interfaces:**
- Consumes: `tripPhase`、`isAtOrAfter`（Task 2）；`Trip`（Task 3）；`resolveActivity`、`useActivityStatuses`、`ActivityStatusControl`（Task 7）；`Tag`、`Sheet`、`useRoute`（Task 6）
- Produces:
  - `type TodayModel = { phase: 'before'; daysToGo: number } | { phase: 'during'; day: Day; items: ResolvedItem[]; nextItem?: ResolvedItem; stay?: Stay } | { phase: 'after' }`
  - `type ResolvedItem = DayItem & { slotState?: SlotState; movedIn?: boolean }`
  - `selectToday(trip: Trip, now: Date, statuses: Record<ActivityId, ActivityStatusDoc>): TodayModel`
  - 規則：某天的活動項目若其 slot 為 `superseded`／`unneeded`／`cancelled`，顯示為劃線並標示原因；若某活動的 active slot 落在這一天但該天沒有對應 item，以 `movedIn: true` 插入（依時間排序）。`nextItem` = 今天第一個 `time` 晚於現在 NZ 時間、且未 done／superseded 的 item。

- [ ] **Step 1: 寫失敗測試**：
  - `selectToday(nz2027, new Date('2027-03-20T00:00:00Z'), {})` → `{phase:'before', daysToGo: 6}`
  - D2 下午（`2027-03-27T01:00:00Z` = NZ 14:00）且冰川狀態為 `{status:'rescheduled', slotId:<D3 AM slot>}`：D2 的冰川 item `slotState:'superseded'`；以同狀態算 D3 時，冰川 item `slotState:'active'`
  - 冰川 active slot 改到 D9 的 Tasman slot 時，D9 的 items 含 `movedIn:true` 的冰川項目
  - D11（`2027-04-05T01:00:00Z`）：`stay` 為 `undefined`（Review Focus #5）
  - `2027-04-06T00:00:00Z` → `{phase:'after'}`
  - `DayView` 渲染 `tentative` item 時出現「待定」標籤；有 `participants` 的 item 顯示參加者名字
- [ ] **Step 2: 執行**，預期 FAIL。
- [ ] **Step 3: 實作**：
  - `TodayView`：before → 倒數大字＋「行前清單：國際駕照、NZTD 入境申報（起飛前 24h）、紐航 App 預辦登機」；during → 今天標題、車程、`nextItem` 卡、時間軸、天候活動的 `ActivityStatusControl`、當晚住宿（城市、入住時間）、MetService 天氣連結、今日路線示意圖（Task 10 完成前留位置）；after → 「旅程已結束，回顧即將登場」。
  - `ItineraryView`：頂部 D1–D11 日期列（橫向捲動，旅途中自動捲到今天），下方 `DayView`：主行程、Plan B（`backups`）、推薦美食（`food`，顯示必點）、住宿。
  - `PlaceCard`：名稱、英文名、`Tag`、Google Maps 導航連結（`https://www.google.com/maps/search/?api=1&query=<encodeURIComponent(mapsQuery)>`），點擊開 `#/place/<id>`。
  - `PlaceDetail`（以 `Sheet` 呈現）：有 `summary` 等欄位時依「30 秒看懂」格式顯示，沒有時只顯示名稱、地區、導航、菜單。
- [ ] **Step 4: 驗證** PASS。
- [ ] **Step 5: Commit** `feat: itinerary and today views`

---

### Task 9: 資訊頁與私密資料

**Files:**
- Create: `src/features/info/InfoView.tsx`、`src/features/info/usePrivateDetails.ts`、`private/example.details.json`、`scripts/seed.ts`、`tests/unit/InfoView.test.tsx`
- Modify: `package.json`（`seed`: `tsx scripts/seed.ts`；安裝 `firebase-admin`、`tsx` 為 devDependencies）

**Interfaces:**
- Consumes: `getDb`（Task 4）；`Session`、`clearSession`（Task 5）；`Trip`（Task 3）
- Produces:
  - `type PrivateDetails = { flightPnr?: Record<string /* FlightGroup.id */, string>; stays?: Record<StayId, { address?: string; host?: string; checkInNotes?: string; bookingRef?: string }>; activities?: Record<ActivityId, { bookingRef?: string; notes?: string }>; car?: { bookingRef?: string } }`
  - `usePrivateDetails(tripId: string): { status: 'loading' } | { status: 'ready'; data: PrivateDetails } | { status: 'missing' } | { status: 'error' }`（文件不存在 → `missing`；權限錯誤 → `error`）
  - `scripts/seed.ts`：讀 `private/<tripId>.details.json`（格式同 `private/example.details.json`，另含 `joinCode`），以 firebase-admin（`GOOGLE_APPLICATION_CREDENTIALS`）寫入 `trips/{tripId}`（`memberIds`、`adminMemberIds: ['paul']`）、`private/joinCode`、`private/details`。參數：`--trip nz-2027`，`--emulator` 時連本機 emulator。
- `InfoView` 區塊：航班（每組；顯示自己所屬的組在最上面；有私密訂位代號時顯示並可一鍵複製）、租車、靠左行駛規則、住宿清單（城市、晚數、入住退房；私密地址與入住說明若有則顯示）、緊急電話（`tel:` 連結）、設定（目前身分、「切換身分」）。

- [ ] **Step 1: 寫失敗測試**：
  - `usePrivateDetails` 被 mock 回 `{status:'missing'}` 時，`InfoView` 顯示「私密資料尚未載入」，航班時刻仍顯示 `NZ063`（Review Focus #3）
  - mock 回 `{status:'ready', data:{flightPnr:{sin:'ABC123'}}}` 時顯示 `ABC123` 與「複製」按鈕
  - 緊急電話「111」渲染為 `href="tel:111"` 的連結
- [ ] **Step 2: 執行**，預期 FAIL。
- [ ] **Step 3: 實作**。`private/example.details.json` 只放明顯的假資料（如 `"flightPnr": {"sin": "XXXXXX"}`、`"joinCode": "NZ27-EXAMPLE"`）。
- [ ] **Step 4: 驗證** PASS；以 emulator 執行 `npm run seed -- --trip nz-2027 --emulator`（搭配一份本機 `private/nz-2027.details.json`，以舊頁面的訂位代號與 Notion 的住宿資訊填寫），在 `VITE_USE_EMULATOR=1 npm run dev` 下手動確認資訊頁顯示私密資料。
- [ ] **Step 5: Commit** `feat: info view, private details, seed script`

---

### Task 10: 路線示意圖與線上地圖

**Files:**
- Create: `src/features/route/routeDiagram.ts`、`RouteDiagram.tsx`、`RouteMap.tsx`、`tests/unit/routeDiagram.test.ts`
- Modify: `src/features/today/TodayView.tsx`、`src/features/itinerary/DayView.tsx`（加入示意圖）、`src/features/itinerary/ItineraryView.tsx`（全程地圖區塊）

**Interfaces:**
- Consumes: `Day.routeStops`、`Place`（Task 3）；`useOnline`（Task 5）
- Produces:
  - `type DiagramNode = { placeId: PlaceId; label: string; x: number; y: number }`
  - `layoutRouteDiagram(stops: Place[], width: number, height: number, padding: number): DiagramNode[]`：將經緯度線性投影到畫布（緯度越南 y 越大），保留相對位置；單一站點置中；所有點落在 padding 內。
  - `RouteDiagram`：SVG 呈現節點、連線、起終點標示與車程文字；不依賴網路。
  - `RouteMap`：Leaflet，`import('leaflet')` 動態載入；只在 `useOnline()` 為 true 時渲染，否則顯示 `RouteDiagram` 並提示「離線中，顯示路線示意圖」。

- [ ] **Step 1: 寫失敗測試**：
  - 三站（Christchurch Airport -43.4895,172.5323；Arthur's Pass -42.9431,171.5647；Hokitika -42.7167,170.9667），畫布 300×200、padding 20：所有節點 `x∈[20,280]`、`y∈[20,180]`；Hokitika 的 `x` 最小；機場的 `y` 最大
  - 單一站點 → `{x:150, y:100}`
  - 空陣列 → `[]`
- [ ] **Step 2: 執行**，預期 FAIL。
- [ ] **Step 3: 實作**。
- [ ] **Step 4: 驗證** PASS。
- [ ] **Step 5: Commit** `feat: offline route diagram and online map`

---

### Task 11: PWA 離線與可安裝

**Files:**
- Create: `public/icons/icon.svg`、`playwright.config.ts`、`tests/e2e/smoke.spec.ts`
- Modify: `vite.config.ts`、`package.json`

**Interfaces:**
- Consumes: 全部前述 task。

- [ ] **Step 1: 設定 `vite-plugin-pwa`**：`registerType: 'autoUpdate'`；manifest：`name: '紐西蘭 2027 旅伴'`、`short_name: 'NZ 2027'`、`lang: 'zh-TW'`、`display: 'standalone'`、`theme_color: '#002B49'`、`background_color: '#FFFFFF'`、`start_url: '/#/today'`；圖示以 `@vite-pwa/assets-generator`（minimal preset）由 `icon.svg` 產生 192／512／maskable／apple-touch。Workbox：precache 所有建置輸出；runtime cache 地圖圖磚（`CacheFirst`，`maxEntries: 400`，30 天）與 open.er-api.com（第 2 階段用，`StaleWhileRevalidate`）。
- [ ] **Step 2: 寫冒煙測試** `tests/e2e/smoke.spec.ts`（Playwright，`devices['iPhone 13']`，`--trace off`，對 `npm run preview` 並以 `VITE_USE_EMULATOR=1` 建置、emulator 已 seed `NZ27-KIWI`）：
  - `join and see today`：輸入 `NZ27-KIWI` → 選 Paul → 看到底部導覽「今天」為目前分頁
  - `itinerary day switch`：點「行程」→ 點 D5 → 看到「Te Anau」
  - `works offline after first load`：加入後重新整理一次讓 service worker 接管 → `context.setOffline(true)` → 重新整理 → 仍看到「離線中」橫幅與行程內容
- [ ] **Step 3: 執行** `npm run test:e2e`，預期 FAIL（設定前）→ 完成設定後 PASS。
- [ ] **Step 4: 驗證** 以 Lighthouse（`npx lighthouse http://localhost:4173 --only-categories=pwa --chrome-flags="--headless --no-sandbox"`，Chrome 路徑 `/opt/pw-browsers/chromium`）確認可安裝；若 Lighthouse 版本已移除 PWA 類別，改為檢查 manifest 與 service worker 皆註冊成功（Playwright 中 `navigator.serviceWorker.controller` 不為 null）。
- [ ] **Step 5: Commit** `feat: PWA offline support and smoke tests`

---

### Task 12: 部署與上線說明

**Files:**
- Create: `.github/workflows/deploy.yml`、`docs/SETUP.md`
- Modify: `.firebaserc`（保留 `demo-nz-2027` 為 emulator 用別名，加入 `prod` 別名，值由使用者建立專案後填入）

**Interfaces:**
- `deploy.yml`：push 到 `main` 時：`npm ci` → `npm test` → `npm run build`（以 repo secrets `VITE_FIREBASE_*` 注入設定）→ `FirebaseExtended/action-hosting-deploy`（`channelId: live`，secret `FIREBASE_SERVICE_ACCOUNT`）→ `firebase deploy --only firestore:rules`。PR 時部署到 preview channel。

- [ ] **Step 1: 撰寫 `docs/SETUP.md`**（給 Paul 的逐步說明，繁體中文）：
  1. GitHub repo 改為私人（Settings → Danger Zone → Change visibility）
  2. 建立 Firebase 專案（Spark 方案）、新增 Web app、啟用 Anonymous 登入、建立 Firestore（地區 `australia-southeast1`）
  3. 把 Web app 設定填入 GitHub repo secrets（`VITE_FIREBASE_API_KEY` 等）
  4. 建立服務帳戶金鑰 → 存成 GitHub secret `FIREBASE_SERVICE_ACCOUNT`；本機另存一份供 seed 使用
  5. 建立 `private/nz-2027.details.json`（照 `private/example.details.json`），執行 seed
  6. 第一次部署、把網址與邀請碼傳給朋友、加到主畫面的方法（iOS Safari「分享 → 加入主畫面」、Android Chrome「安裝 app」）
- [ ] **Step 2: 驗證**：`npx actionlint .github/workflows/deploy.yml`（無則以 `npx --yes @action-validator/cli`）無錯；`npm test`、`npm run test:rules`、`npm run build` 全部 PASS。
- [ ] **Step 3: Commit** `chore: deployment workflow and setup guide`

---

## 待使用者提供（不阻擋其他 task）

- 每位成員搭哪一組航班（Notion 顯示「台灣出發 3/25」與「新加坡出發 3/26」兩組），以及台灣出發組的航班編號與時刻。Task 3 先以新加坡組為全員，收到後補上第二個 `FlightGroup`。
- 跳傘參加名單（Notion 投票欄位對應不清楚時）。
- 建立 Firebase 專案（Task 12 的說明完成後即可進行；開發與測試全程使用 emulator，不需等待）。
