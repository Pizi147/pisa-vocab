// ============================================================
//  PHẦN THƯỞNG & ĐỘNG LỰC  (V5 — 05/08/2026)
//  XP · cấp độ · chuỗi ngày + băng bảo vệ · nhiệm vụ ngày · huy hiệu
//
//  NGUYÊN TẮC QUAN TRỌNG:
//  Toàn bộ phần này chỉ để ĐỘNG VIÊN. Nó KHÔNG bao giờ được đụng vào lịch ôn
//  tập (SM-2) hay tiến độ thật của học sinh. Nếu bảng thưởng lỗi hay chưa chạy
//  file SQL, mọi hàm ở đây đều im lặng bỏ qua để việc học không bị chặn.
// ============================================================

// ---------- CẤP ĐỘ ----------
// Mỗi cấp cần nhiều XP hơn cấp trước một chút, nhưng không dốc quá để em
// không cụt hứng: cấp n cần 40*n XP (cấp 1→2 tốn 40, 2→3 tốn 80...).
const LV_NAMES = ["Tân binh", "Chăm chỉ", "Kiên trì", "Vững vàng", "Cao thủ", "Bậc thầy", "Huyền thoại"];
function levelOf(xp) {
  let lv = 1, need = 40, left = Math.max(0, xp | 0);
  while (left >= need) { left -= need; lv++; need = 40 * lv; }
  return { level: lv, inLevel: left, needed: need, name: LV_NAMES[Math.min(lv - 1, LV_NAMES.length - 1)] };
}

// ---------- ĐIỂM XP ----------
const XP = {
  correct: 2,          // mỗi câu trả lời đúng
  wordLearned: 5,      // lần đầu một từ lên bậc (stage 0 → 1)
  wordMastered: 15,    // một từ đạt bậc cao nhất
  sessionDone: 10,     // hoàn thành 1 lượt học/ôn
  quest: 25,           // xong 1 nhiệm vụ ngày
  gameRun: 5           // chơi xong 1 ván game (ít thôi, để game không thành lối tắt cày XP)
};

// ---------- NHIỆM VỤ HẰNG NGÀY ----------
// Ba việc nhỏ, làm bình thường là xong — cốt để em có lý do mở web mỗi ngày.
const QUESTS = [
  { key: "answer15", label: "Trả lời 15 câu", icon: "✍️", goal: 15,
    tip: "Làm bài ở bất kỳ bộ nào cũng tính" },
  { key: "streak8",  label: "Đúng 8 câu liên tiếp", icon: "🎯", goal: 8,
    tip: "Bình tĩnh đọc kỹ là được" },
  { key: "review",   label: "Ôn hết từ cần ôn hôm nay", icon: "🔥", goal: 1,
    tip: "Vào mục Ôn tập ở trang chủ" }
];

// ---------- HUY HIỆU ----------
// Mỗi huy hiệu là một cột mốc rõ ràng, em nhìn là biết phải làm gì để có.
// check(st) nhận một bản tóm tắt số liệu và trả về true nếu đủ điều kiện.
const BADGES = [
  { key: "first",        icon: "🌱", name: "Bước đầu tiên",   desc: "Hoàn thành lượt học đầu tiên",
    check: s => s.sessions >= 1 },
  { key: "streak3",      icon: "🔥", name: "Ba ngày liền",     desc: "Học 3 ngày liên tiếp",
    check: s => s.streak >= 3 },
  { key: "streak7",      icon: "⚡", name: "Tuần trọn vẹn",    desc: "Học 7 ngày liên tiếp",
    check: s => s.streak >= 7 },
  { key: "streak30",     icon: "💎", name: "Bền bỉ 30 ngày",   desc: "Học 30 ngày liên tiếp",
    check: s => s.streak >= 30 },
  { key: "learned50",    icon: "📗", name: "50 từ đã học",     desc: "Học qua 50 từ",
    check: s => s.learned >= 50 },
  { key: "learned200",   icon: "📚", name: "200 từ đã học",    desc: "Học qua 200 từ",
    check: s => s.learned >= 200 },
  { key: "mastered25",   icon: "🏅", name: "25 từ đã thuộc",   desc: "Thuộc hẳn 25 từ",
    check: s => s.mastered >= 25 },
  { key: "mastered100",  icon: "🏆", name: "100 từ đã thuộc",  desc: "Thuộc hẳn 100 từ",
    check: s => s.mastered >= 100 },
  { key: "clean",        icon: "🧹", name: "Sạch bóng",        desc: "Ôn hết từ bỏ quên, không còn từ nào quá hạn",
    check: s => s.everClean },
  { key: "combo20",      icon: "🎯", name: "Chuỗi 20 câu",     desc: "Đúng 20 câu liên tiếp",
    check: s => s.bestCombo >= 20 },
  { key: "sprint20",     icon: "🏃", name: "Chân chạy",        desc: "Đúng 20 câu trong 60 giây",
    check: s => s.bestSprint >= 20 },
  { key: "lives30",      icon: "❤️", name: "Sống dai",         desc: "Đi được 30 câu ở chế độ 3 mạng",
    check: s => s.bestLives >= 30 },
  { key: "quest10",      icon: "📋", name: "Chăm nhiệm vụ",    desc: "Hoàn thành 10 nhiệm vụ ngày",
    check: s => s.questsDone >= 10 },
  { key: "level5",       icon: "⭐", name: "Cấp 5",            desc: "Đạt cấp độ 5",
    check: s => s.level >= 5 },
  { key: "level10",      icon: "👑", name: "Cấp 10",           desc: "Đạt cấp độ 10",
    check: s => s.level >= 10 }
];
const badgeByKey = k => BADGES.find(b => b.key === k);

// ============================================================
//  ĐỌC / GHI HỒ SƠ
// ============================================================
let _rw = null;                 // hồ sơ đang dùng trong phiên này
let _rwBadges = new Set();      // huy hiệu đã có
let _rwReady = false;           // đã tải xong chưa
let _rwOff = false;             // true nếu chưa chạy file SQL → tắt hẳn, không báo lỗi

const RW_BLANK = () => ({ xp: 0, streak: 0, best_streak: 0, last_day: null,
  freezes: 1, freeze_week: null, best_sprint: 0, best_lives: 0, quests: {} });

// Số tuần ISO, dùng để mỗi tuần cấp lại 1 băng bảo vệ
function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return `${t.getUTCFullYear()}-W${String(Math.ceil(((t - y0) / 864e5 + 1) / 7)).padStart(2, "0")}`;
}

async function loadRewards(studentId) {
  if (_rwOff) return null;
  try {
    const { data, error } = await sb.from("student_rewards").select("*").eq("student_id", studentId).maybeSingle();
    if (error) throw error;
    if (data) _rw = data;
    else {
      // em mới → tự tạo hồ sơ, khỏi cần thầy/cô làm gì
      const { data: ins } = await sb.from("student_rewards")
        .insert({ student_id: studentId, ...RW_BLANK() }).select().single();
      _rw = ins || { student_id: studentId, ...RW_BLANK() };
    }
    const { data: bg } = await sb.from("student_badges").select("badge_key").eq("student_id", studentId);
    _rwBadges = new Set((bg || []).map(b => b.badge_key));
    _rwReady = true;
    await refillFreeze(studentId);
    return _rw;
  } catch (e) {
    // Chưa chạy V5-MIGRATION-THUONG.sql → tắt phần thưởng, việc học vẫn chạy bình thường
    console.warn("Phần thưởng chưa sẵn sàng (chạy V5-MIGRATION-THUONG.sql để bật):", e.message);
    _rwOff = true;
    return null;
  }
}
function rewardsOn() { return _rwReady && !_rwOff && !!_rw; }

async function saveRewards(patch) {
  if (!rewardsOn()) return;
  Object.assign(_rw, patch);
  try {
    await sb.from("student_rewards")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("student_id", _rw.student_id);
  } catch (e) { console.warn("Lưu thưởng lỗi:", e.message); }
}

// Mỗi tuần cấp lại 1 băng bảo vệ (tối đa giữ 2, không cho tích trữ vô hạn)
async function refillFreeze(studentId) {
  if (!rewardsOn()) return;
  const wk = isoWeek();
  if (_rw.freeze_week === wk) return;
  await saveRewards({ freezes: Math.min(2, (_rw.freezes || 0) + 1), freeze_week: wk });
}

// ============================================================
//  CHUỖI NGÀY HỌC  (+ băng bảo vệ)
//  Gọi mỗi khi em làm xong ít nhất 1 câu trong ngày.
//  Trả về { streak, usedFreeze, lost } để giao diện báo cho em biết.
// ============================================================
async function touchStreak() {
  if (!rewardsOn()) return null;
  const today = todayStr();
  if (_rw.last_day === today) return { streak: _rw.streak, already: true };

  const gap = _rw.last_day ? daysBetweenStr(_rw.last_day, today) : null;
  let streak = _rw.streak || 0, usedFreeze = false, lost = false;

  if (gap === null) streak = 1;                       // lần đầu học
  else if (gap === 1) streak = streak + 1;            // học liền ngày → nối chuỗi
  else if (gap === 2 && (_rw.freezes || 0) > 0) {     // nghỉ đúng 1 hôm → tiêu 1 băng
    streak = streak + 1; usedFreeze = true;
  } else { streak = 1; lost = gap > 1; }              // nghỉ dài → làm lại từ đầu

  await saveRewards({
    streak,
    best_streak: Math.max(_rw.best_streak || 0, streak),
    last_day: today,
    freezes: usedFreeze ? _rw.freezes - 1 : _rw.freezes
  });
  return { streak, usedFreeze, lost };
}

// ============================================================
//  CỘNG XP  — trả về { gained, levelUp } để giao diện ăn mừng
// ============================================================
async function addXp(amount) {
  if (!rewardsOn() || !amount) return null;
  const before = levelOf(_rw.xp).level;
  const xp = (_rw.xp || 0) + amount;
  await saveRewards({ xp });
  const after = levelOf(xp).level;
  return { gained: amount, xp, levelUp: after > before ? after : 0 };
}

// ============================================================
//  NHIỆM VỤ HẰNG NGÀY
//  quests trong CSDL: { date: "2026-08-05", done: ["answer15", ...] }
// ============================================================
function questState() {
  const today = todayStr();
  const q = _rw?.quests || {};
  const done = q.date === today ? (q.done || []) : [];
  return { today, done: new Set(done) };
}
function questsLeft() {
  if (!rewardsOn()) return [];
  const { done } = questState();
  return QUESTS.filter(q => !done.has(q.key));
}
// Đánh dấu 1 nhiệm vụ đã xong → cộng XP. Trả về nhiệm vụ vừa xong (hoặc null).
async function completeQuest(key) {
  if (!rewardsOn()) return null;
  const { today, done } = questState();
  if (done.has(key)) return null;
  const q = QUESTS.find(x => x.key === key);
  if (!q) return null;
  // Ghi vào _rw NGAY (đồng bộ) trước khi await, để hai lời gọi sát nhau
  // — vd vừa đủ "15 câu" vừa đủ "8 câu liên tiếp" — không cùng ăn thưởng 2 lần.
  done.add(key);
  const total = (_rw.quests?.total || 0) + 1;
  _rw.quests = { date: today, done: [...done], total };
  await saveRewards({ quests: _rw.quests });
  await addXp(XP.quest);
  return q;
}

// ============================================================
//  HUY HIỆU — kiểm tra và trao những cái vừa đủ điều kiện
//  Trả về mảng huy hiệu MỚI để giao diện nổ hiệu ứng.
// ============================================================
async function checkBadges(stats) {
  if (!rewardsOn()) return [];
  const s = { level: levelOf(_rw.xp).level, streak: _rw.streak || 0,
              bestSprint: _rw.best_sprint || 0, bestLives: _rw.best_lives || 0,
              questsDone: _rw.quests?.total || 0, ...stats };
  const fresh = BADGES.filter(b => !_rwBadges.has(b.key) && b.check(s));
  if (!fresh.length) return [];
  // Đánh dấu đã có NGAY trước khi ghi: nếu 2 lượt chạy gần nhau (vd vừa xong bài
  // vừa xong game) thì lần sau không xét lại và không ghi trùng.
  fresh.forEach(b => _rwBadges.add(b.key));
  try {
    const { error } = await sb.from("student_badges").insert(
      fresh.map(b => ({ student_id: _rw.student_id, badge_key: b.key })));
    if (error) throw error;
  } catch (e) {
    console.warn("Trao huy hiệu lỗi:", e.message);
    return [];   // ghi hỏng thì không ăn mừng, nhưng cũng không thử lại liên tục
  }
  return fresh;
}
function myBadges() {
  return BADGES.map(b => ({ ...b, owned: _rwBadges.has(b.key) }));
}

// ============================================================
//  KỶ LỤC GAME — chỉ ghi khi PHÁ được kỷ lục cũ
// ============================================================
async function saveGameRecord(game, score) {
  if (!rewardsOn()) return { best: 0, isRecord: false };
  const field = game === "sprint" ? "best_sprint" : "best_lives";
  const old = _rw[field] || 0;
  if (score > old) { await saveRewards({ [field]: score }); return { best: score, isRecord: true }; }
  return { best: old, isRecord: false };
}
