import { addOrUpdatePlayer, updateLeaderboard } from './leaderboard.js';

// --- داده‌ها در localStorage ---
const STORAGE_KEY = "hkm-miner-profile";
const HISTORY_KEY = "hkm-miner-history";
const THEME_KEY = "hkm-miner-theme";

function now() { return Date.now(); }
function msToTime(ms) {
  let total = Math.floor(ms/1000);
  let h = Math.floor(total/3600);
  let m = Math.floor((total%3600)/60);
  let s = total%60;
  let out = [];
  if (h) out.push(`${h}س`);
  if (m) out.push(`${m}د`);
  if (s) out.push(`${s}ث`);
  return out.join(' ') || 'کمتر از 1 ث';
}

// --- پروفایل بازیکن ---
export function getProfile() {
  let data = localStorage.getItem(STORAGE_KEY);
  if (data) return JSON.parse(data);
  return { username: 'بازیکن بی‌نام', avatar: '🛡️', balance: 0, level: 1, lastMine: 0, lastDaily: 0 };
}
export function setProfile(username, avatar) {
  let profile = getProfile();
  profile.username = username;
  profile.avatar = avatar;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

// --- کوول‌داون‌ها ---
export function getMinerCooldown() {
  const profile = getProfile();
  let mineCD = Math.max(0, profile.lastMine + 3600_000 - now());
  let dailyCD = Math.max(0, profile.lastDaily + 86400_000 - now());
  return {
    mineCD: mineCD > 0 ? msToTime(mineCD) : "",
    dailyCD: dailyCD > 0 ? msToTime(dailyCD) : ""
  };
}

// --- ماین کردن ---
window.minerMine = async function () {
  let profile = getProfile();
  let cd = profile.lastMine + 3600_000 - now();
  if (cd > 0) {
    return { success: false, cooldown: msToTime(cd) };
  }
  profile.balance += 1;
  profile.level = Math.floor(Math.sqrt(profile.balance)) + 1;
  profile.lastMine = now();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  saveHistory(`ماین HKM (+1)`);
  addOrUpdatePlayer(profile.username, profile.avatar, profile.balance);
  updateLeaderboard();
  return { success: true };
};

// --- جایزه روزانه ---
window.minerDaily = async function () {
  let profile = getProfile();
  let cd = profile.lastDaily + 86400_000 - now();
  if (cd > 0) {
    return { success: false, cooldown: msToTime(cd) };
  }
  let reward = 5 + profile.level;
  profile.balance += reward;
  profile.lastDaily = now();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  saveHistory(`جایزه روزانه (+${reward})`);
  addOrUpdatePlayer(profile.username, profile.avatar, profile.balance);
  updateLeaderboard();
  return { success: true };
};

// --- سطح بازیکن ---
export function updateBalanceUI(el) {
  el.textContent = getProfile().balance;
}
export function updateLevelUI(el) {
  el.textContent = getProfile().level;
}

// --- تاریخچه فعالیت ---
function getHistory() {
  let data = localStorage.getItem(HISTORY_KEY);
  return data ? JSON.parse(data) : [];
}
function saveHistory(msg) {
  let history = getHistory();
  history.unshift({ msg, time: new Date().toLocaleString('fa-IR') });
  if (history.length > 20) history = history.slice(0, 20);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}
export function updateHistoryUI(listEl) {
  let history = getHistory();
  listEl.innerHTML = "";
  history.forEach(item => {
    let li = document.createElement('li');
    li.textContent = `${item.msg} - ${item.time}`;
    listEl.appendChild(li);
  });
}

// --- تم شب و روز ---
export function getTheme() {
  return localStorage.getItem(THEME_KEY) || 'day';
}
export function setTheme(t) {
  localStorage.setItem(THEME_KEY, t);
}

// --- لیدربورد ---
export function updateLeaderboardUI(listEl) {
  import('./leaderboard.js').then(mod => {
    let leaderboard = mod.getLeaderboard();
    listEl.innerHTML = "";
    leaderboard.forEach((p, idx) => {
      let li = document.createElement('li');
      li.innerHTML = `<span style="font-size:1.2em">${p.avatar}</span> <b>${p.username}</b> — <span style="color:#bfa43a">HKM:${p.balance}</span> (سطح:${p.level})`;
      if (idx === 0) li.style.fontWeight = "bold";
      listEl.appendChild(li);
    });
  });
}