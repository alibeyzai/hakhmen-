import { getProfile, setProfile, updateBalanceUI, updateLevelUI, updateHistoryUI, updateLeaderboardUI, getTheme, setTheme } from './miner.js';
import { getLeaderboard, updateLeaderboard, addOrUpdatePlayer } from './leaderboard.js';

// DOM elements
const usernameInput = document.getElementById('username-input');
const avatarEls = document.querySelectorAll('.avatar');
const saveProfileBtn = document.getElementById('save-profile-btn');
const userNameEl = document.getElementById('user-name');
const userAvatarEl = document.getElementById('user-avatar');
const userBalanceEl = document.getElementById('user-balance');
const userLevelEl = document.getElementById('user-level');
const mineBtn = document.getElementById('mine-btn');
const dailyBtn = document.getElementById('daily-btn');
const cooldownInfo = document.getElementById('cooldown-info');
const historyList = document.getElementById('activity-history');
const leaderboardList = document.getElementById('leaderboard-list');
const themeToggleBtn = document.getElementById('theme-toggle-btn');

let selectedAvatar = "🛡️";

// --- پروفایل: انتخاب و ذخیره ---
avatarEls.forEach(el => {
  el.addEventListener('click', () => {
    avatarEls.forEach(e => e.classList.remove('selected'));
    el.classList.add('selected');
    selectedAvatar = el.dataset.avatar;
  });
});

// ذخیره نام و آواتار
saveProfileBtn.addEventListener('click', () => {
  const username = usernameInput.value.trim() || 'بازیکن بی‌نام';
  setProfile(username, selectedAvatar);
  updateUserInfo();
  addOrUpdatePlayer(username, selectedAvatar);
  updateLeaderboardUI(leaderboardList);
});

// --- نمایش اطلاعات بازیکن ---
function updateUserInfo() {
  const profile = getProfile();
  userNameEl.textContent = profile.username;
  userAvatarEl.textContent = profile.avatar;
  updateBalanceUI(userBalanceEl);
  updateLevelUI(userLevelEl);
  updateHistoryUI(historyList);
  updateLeaderboardUI(leaderboardList);
  updateCooldownInfo();
}
window.updateUserInfo = updateUserInfo; // برای miner.js

// --- ماین HKM ---
mineBtn.addEventListener('click', async () => {
  const result = await window.minerMine();
  updateUserInfo();
  if (result.cooldown) {
    cooldownInfo.textContent = `زمان باقی‌مانده برای ماین بعدی: ${result.cooldown}`;
  }
});

// --- جایزه روزانه ---
dailyBtn.addEventListener('click', async () => {
  const result = await window.minerDaily();
  updateUserInfo();
  if (result.cooldown) {
    cooldownInfo.textContent = `زمان دریافت جایزه بعدی: ${result.cooldown}`;
  }
});

// --- نمایش زمان باقی‌مانده ---
function updateCooldownInfo() {
  const { mineCD, dailyCD } = window.getMinerCooldown();
  let msg = "";
  if (mineCD) msg += `زمان باقی‌مانده برای ماین بعدی: ${mineCD}\n`;
  if (dailyCD) msg += `زمان دریافت جایزه بعدی: ${dailyCD}\n`;
  cooldownInfo.textContent = msg.trim();
}

// --- تم شب و روز ---
function applyTheme() {
  const theme = getTheme();
  document.body.classList.toggle('night', theme === 'night');
}
themeToggleBtn.addEventListener('click', () => {
  setTheme(getTheme() === 'night' ? 'day' : 'night');
  applyTheme();
});
applyTheme();

// --- راه‌اندازی اولیه ---
function init() {
  // آواتار انتخاب‌شده را ست کند
  const profile = getProfile();
  usernameInput.value = profile.username;
  avatarEls.forEach(el => {
    if (el.dataset.avatar === profile.avatar) el.classList.add('selected');
    else el.classList.remove('selected');
  });
  updateUserInfo();
}
init();
