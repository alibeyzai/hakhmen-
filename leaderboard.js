const LB_KEY = "hkm-miner-leaderboard";

// --- تابع دریافت لیدربورد ---
export function getLeaderboard() {
  let data = localStorage.getItem(LB_KEY);
  if (!data) return [];
  let arr = JSON.parse(data);
  arr.forEach(p => { p.level = Math.floor(Math.sqrt(p.balance || 0)) + 1; });
  arr.sort((a, b) => b.balance - a.balance);
  return arr.slice(0, 10);
}

// افزودن یا بروزرسانی بازیکن
export function addOrUpdatePlayer(username, avatar, balance) {
  let lb = getLeaderboard();
  let idx = lb.findIndex(p => p.username === username);
  if (idx > -1) {
    lb[idx].balance = balance ?? lb[idx].balance;
    lb[idx].avatar = avatar ?? lb[idx].avatar;
  } else {
    lb.push({ username, avatar, balance: balance ?? 0 });
  }
  localStorage.setItem(LB_KEY, JSON.stringify(lb));
}

// بروزرسانی لیدربورد با داده فعلی پروفایل
export function updateLeaderboard() {
  let profile = JSON.parse(localStorage.getItem("hkm-miner-profile") || '{}');
  if (!profile.username) return;
  addOrUpdatePlayer(profile.username, profile.avatar, profile.balance);
}