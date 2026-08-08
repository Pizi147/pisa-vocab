# 🎮 Phần thưởng & Game — đã tạm gỡ ngày 05/08/2026

Toàn bộ mã vẫn còn nguyên trong thư mục này, **không mất gì cả**. Web hiện chạy sạch, không còn dấu vết XP, huy hiệu hay game.

---

## Trong thư mục này có gì

| File | Là gì | Bật lại thì làm gì với nó |
|---|---|---|
| `reward.js` | Engine XP, cấp độ, chuỗi ngày, băng bảo vệ, nhiệm vụ, huy hiệu | Chép về `vocab-app/js/` |
| `khoi-code-hoc-sinh.js.txt` | 282 dòng giao diện thưởng + 2 game, cắt từ `hoc-sinh.html` | Dán lại vào `hoc-sinh.html` |
| `style-phan-thuong.css` | 77 dòng CSS cho thanh XP, tủ huy hiệu, thẻ game | Dán lại vào `css/style.css` |
| `V5-MIGRATION-THUONG.sql` | Tạo 2 bảng `student_rewards` + `student_badges` | Chạy lại trên Supabase |
| `kiem-thu-game.js.txt` | 216 dòng kiểm thử cho phần này | Dán lại vào `kiem-thu/kiem-thu.js` |
| `XOA-BANG-TREN-SUPABASE.sql` | Hướng dẫn gỡ 2 bảng khỏi Supabase | (chỉ dùng lúc gỡ) |

---

## Bật lại — 6 bước

### 1. Chạy lại SQL
Supabase → SQL Editor → New query → dán `V5-MIGRATION-THUONG.sql` → Run.
*(Nếu lúc gỡ bạn chọn "Cách 2 — đổi tên bảng" thì đổi tên ngược lại là xong, có luôn dữ liệu cũ:)*

```sql
alter table zz_luutru_student_rewards rename to student_rewards;
alter table zz_luutru_student_badges  rename to student_badges;
```

### 2. Chép `reward.js` về
Từ thư mục này sang `vocab-app/js/reward.js`.

### 3. Nạp lại script — `vocab-app/hoc-sinh.html`
Tìm dòng `<script src="js/engine3.js"></script>`, thêm ngay dưới:

```html
<script src="js/reward.js"></script>
```

### 4. Dán lại HTML — `vocab-app/hoc-sinh.html`

**a)** Ngay TRƯỚC dòng `<!-- Mục tiêu hôm nay ... -->`, thêm:
```html
<div id="rw-bar"></div>
```

**b)** Ngay SAU dòng `<button class="cta-main hidden" id="cta-main" ...></button>`, thêm:
```html
<div id="rw-quests"></div>
<div id="rw-games"></div>
```

**c)** Ngay TRƯỚC dòng `<!-- ============ TIẾN ĐỘ CỦA TÔI ============ -->`, thêm:
```html
<div id="view-game" class="hidden">
  <div id="game-area"></div>
</div>
```

### 5. Dán lại JavaScript — `vocab-app/hoc-sinh.html`

**a)** Tìm khối chú thích `// PHẦN THƯỞNG & GAME — ĐÃ TẠM GỠ` (khoảng dòng 1080). **Xoá cả khối đó** (từ dòng `// ====...` tới hết `function resetSessionCounters() {...}`) rồi dán toàn bộ nội dung `khoi-code-hoc-sinh.js.txt` vào đúng chỗ ấy.

**b)** Trong `switchView`, thêm lại biến `game` và phần dọn đồng hồ:
```js
let curView = "home";
// Khai báo ở ĐÂY (không phải cạnh phần game bên dưới) vì switchView cần đọc nó;
// với `let` mà khai báo sau thì gọi sớm sẽ lỗi "Cannot access before initialization".
let game = null;
function switchView(name) {
  // Rời màn game giữa chừng thì phải dọn đồng hồ, không thì nó chạy ngầm.
  if (curView === "game" && name !== "game" && game) {
    if (game.timer) clearInterval(game.timer);
    game = null;
  }
  curView = name;
```
Và thêm `"game"` vào **cả hai** mảng ngay dưới đó (danh sách view, và danh sách làm sáng nút "Trang chủ").

**c)** Trong `showHome`, thêm lại việc nạp hồ sơ thưởng:
```js
const [setStats, act] = await Promise.all([
  getSetStats(student.id, mySets.map(s => s.id)),
  getStudentActivity(student.id),
  loadRewards(student.id)
]);
renderRewardBar(); renderQuests(); renderGames();
```

**d)** Cuối hàm `renderDone()` (màn xong lượt học bộ), đổi `resetSessionCounters();` thành:
```js
if (rewardsOn()) {
  const xp = await addXp(_sesXp + XP.sessionDone);
  await afterStudyRewards({ bestCombo: _sesBestCombo, levelUp: xp?.levelUp });
  resetSessionCounters();
}
```

**e)** Cuối hàm `renderReviewDone()` (màn xong lượt ôn), đổi `resetSessionCounters();` thành:
```js
if (rewardsOn()) {
  const xp = await addXp(_sesXp + XP.sessionDone);
  const stillDue = Object.values(st.wrong || {}).some(s => s && s.size);
  if (!wrongN && !stillDue) {
    const q = await completeQuest("review");
    if (q) questToast(q);
  }
  await afterStudyRewards({ bestCombo: _sesBestCombo, levelUp: xp?.levelUp });
  resetSessionCounters();
}
```

**f)** Trong `trackAnswer`, thêm lại phần tính nhiệm vụ và XP:
```js
let _sesAnswered = 0, _sesCombo = 0, _sesBestCombo = 0, _sesXp = 0;
function trackAnswer(ok) {
  _sesAnswered++;
  if (ok) { _sesCombo++; _sesBestCombo = Math.max(_sesBestCombo, _sesCombo); _sesXp += XP.correct; }
  else _sesCombo = 0;
  if (!rewardsOn()) return;
  if (_sesAnswered >= 15) completeQuest("answer15").then(q => q && questToast(q));
  if (_sesBestCombo >= 8) completeQuest("streak8").then(q => q && questToast(q));
}
```
*(nhớ thêm `_sesXp = 0;` vào `resetSessionCounters` nữa)*

### 6. CSS, service worker, kiểm thử
- Dán `style-phan-thuong.css` vào `css/style.css`, ngay trước dòng `/* ====== TIẾN ĐỘ HỌC SINH — bản tối giản ====== */`.
- Trong `service-worker.js`: thêm `"js/reward.js"` vào mảng `SHELL`, và **tăng số phiên bản cache**.
- Dán `kiem-thu-game.js.txt` vào `kiem-thu/kiem-thu.js`, ngay trước dòng `// ---- MỤC 2: trang tiến độ học sinh bản tối giản ----`.
- Trong `kiem-thu.js`, khôi phục dữ liệu giả và ràng buộc UNIQUE:
  ```js
  // thêm vào cuối object DB:
  student_rewards: [
    { student_id: "s1", xp: 120, streak: 4, best_streak: 9, last_day: ds(-1),
      freezes: 1, freeze_week: null, best_sprint: 12, best_lives: 8, quests: {} }
  ],
  student_badges: [{ id: "b1", student_id: "s1", badge_key: "first", earned_at: iso(-5) }]

  // trong hàm insert của Supabase giả, đổi lại:
  const UNIQ = { student_badges: ["student_id", "badge_key"], student_rewards: ["student_id"] };

  // và đổi lại khoá chính:
  _pk: table === "student_rewards" ? "student_id" : "id",
  ```
- Chạy `kiem-thu/CHAY-KIEM-THU.bat`, phải đạt hết.

---

## ⚠️ Hai điều dễ quên khi bật lại

**1. Game KHÔNG được đụng vào lịch ôn tập.** Lượt chơi ghi vào `question_attempts` với `exercise_kind = "game"` và **phải bị loại** ở mọi truy vấn thống kê bằng `.neq("exercise_kind", "game")`.

Chỗ lọc này **vẫn đang còn nguyên trong code** dù đã gỡ game (ở `loadSetBundle`, `loadMyProgress` trong `engine3.js`, và `att:correct` trong `admin.html`) — cố ý giữ lại để lỡ có dữ liệu game cũ thì cũng không làm sai thống kê. **Đừng xoá chúng đi.**

Quên lọc thì hậu quả là: chơi game xong là hết câu để học nghiêm túc, và trả lời vội trong lúc chạy đua sẽ làm tụt oan mức thuộc của từ.

**2. Biến `game` phải khai báo ở đầu file**, cạnh `curView`. Nếu khai báo ở dưới (cạnh phần game) thì `switchView` gọi nó trước khi được khởi tạo → lỗi *"Cannot access 'game' before initialization"*, cả trang học sinh trắng xoá.
