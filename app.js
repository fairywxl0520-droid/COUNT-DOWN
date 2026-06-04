const STORAGE_KEY = "concert-ticket-reminders";

const text = {
  noNotification: "\u5f53\u524d\u6d4f\u89c8\u5668\u4e0d\u652f\u6301\u7cfb\u7edf\u901a\u77e5\uff0c\u53ef\u4ee5\u7ee7\u7eed\u4f7f\u7528\u9875\u9762\u5f39\u7a97\u63d0\u9192\u3002",
  notificationOn: "\u7cfb\u7edf\u901a\u77e5\u5df2\u5f00\u542f",
  notificationButton: "\u5f00\u542f\u7cfb\u7edf\u901a\u77e5",
  autoOpenOn: "\u81ea\u52a8\u6253\u5f00\u5df2\u5f00\u542f",
  autoOpenButton: "\u5f00\u542f\u81ea\u52a8\u6253\u5f00",
  autoOpenBlocked: "\u6d4f\u89c8\u5668\u62e6\u622a\u4e86\u81ea\u52a8\u6253\u5f00\u7a97\u53e3\uff0c\u8bf7\u5141\u8bb8\u5f39\u51fa\u7a97\u53e3\u540e\u518d\u8bd5\u3002",
  autoOpenWaitingTitle: "\u5df2\u5f00\u542f\u81ea\u52a8\u6253\u5f00",
  autoOpenWaitingBody: "\u8bf7\u4fdd\u7559\u8fd9\u4e2a\u7a97\u53e3\uff0c\u5230\u70b9\u540e\u4f1a\u81ea\u52a8\u8df3\u5230\u8d2d\u7968\u9875\u3002",
  taskCount: "\u4e2a\u4efb\u52a1",
  nextPrefix: "\u4e0b\u4e00\u4e2a\uff1a",
  noPending: "\u6682\u65e0\u5f85\u63d0\u9192\u4efb\u52a1",
  empty: "\u8fd8\u6ca1\u6709\u4efb\u52a1\uff0c\u5148\u4fdd\u5b58\u4e00\u4e2a\u5f00\u7968\u63d0\u9192\u3002",
  reminded: "\u5df2\u63d0\u9192",
  open: "\u6253\u5f00",
  delete: "\u5220\u9664",
  alarmSuffix: "\u5f00\u7968\uff0c\u6b63\u5728\u4e3a\u4f60\u6253\u5f00\u7f51\u9875\u3002",
  notificationTitle: "\u6f14\u5531\u4f1a\u5f00\u7968\u63d0\u9192",
  notificationBody: "\u5230\u70b9\u4e86\uff0c\u51c6\u5907\u62a2\u7968\u3002",
  day: "\u5929",
  hour: "\u5c0f\u65f6",
  minute: "\u5206\u949f",
  second: "\u79d2",
  later: "\u540e",
  installed: "\u5df2\u5b89\u88c5\u5230\u4e3b\u5c4f\u5e55\uff0c\u53ef\u4ee5\u50cf\u666e\u901a App \u4e00\u6837\u6253\u5f00\u3002",
  installReady: "\u70b9\u51fb\u5b89\u88c5\uff0c\u5c06\u5f00\u7968\u52a9\u624b\u6dfb\u52a0\u5230\u4e3b\u5c4f\u5e55\u3002",
  iosInstall: "\u8bf7\u5728 Safari \u4e2d\u70b9\u51fb\u201c\u5206\u4eab\u201d\uff0c\u518d\u9009\u62e9\u201c\u6dfb\u52a0\u5230\u4e3b\u5c4f\u5e55\u201d\u3002",
  noCountdown: "\u6682\u65e0\u5f85\u5f00\u7968\u4efb\u52a1",
  countdownEmpty: "\u6dfb\u52a0\u4efb\u52a1\u540e\uff0c\u8fd9\u91cc\u4f1a\u663e\u793a\u5927\u5b57\u5012\u8ba1\u65f6\u3002",
  saleStarted: "\u5df2\u5230\u5f00\u7968\u65f6\u95f4",
  preReminder: "\u5f00\u7968\u9884\u63d0\u9192",
  minutesUntil: "\u5206\u949f\u540e\u5f00\u7968",
  reminderLevels: "\u63d0\u9192\uff1a",
  atSaleTime: "\u5230\u70b9",
};

const taskForm = document.querySelector("#taskForm");
const titleInput = document.querySelector("#titleInput");
const timeInput = document.querySelector("#timeInput");
const urlInput = document.querySelector("#urlInput");
const taskList = document.querySelector("#taskList");
const taskCount = document.querySelector("#taskCount");
const nextHint = document.querySelector("#nextHint");
const enableAutoOpenBtn = document.querySelector("#enableAutoOpenBtn");
const enableNotifyBtn = document.querySelector("#enableNotifyBtn");
const alarmDialog = document.querySelector("#alarmDialog");
const alarmTitle = document.querySelector("#alarmTitle");
const alarmTime = document.querySelector("#alarmTime");
const openNowBtn = document.querySelector("#openNowBtn");
const closeDialogBtn = document.querySelector("#closeDialogBtn");
const installAppBtn = document.querySelector("#installAppBtn");
const showIosHelpBtn = document.querySelector("#showIosHelpBtn");
const iosHelpDialog = document.querySelector("#iosHelpDialog");
const closeIosHelpBtn = document.querySelector("#closeIosHelpBtn");
const installStatus = document.querySelector("#installStatus");
const countdownTitle = document.querySelector("#countdownTitle");
const countdownDate = document.querySelector("#countdownDate");
const countdownClock = document.querySelector("#countdownClock");
const countdownOpenBtn = document.querySelector("#countdownOpenBtn");
const alarmEyebrow = document.querySelector("#alarmEyebrow");

let tasks = loadTasks();
let activeAlarmUrl = "";
let autoOpenWindow = null;
let deferredInstallPrompt = null;

setDefaultTime();
render();
setInterval(checkReminders, 1000);
setupPwa();

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const task = {
    id: crypto.randomUUID(),
    title: titleInput.value.trim(),
    time: timeInput.value,
    url: normalizeUrl(urlInput.value.trim()),
    reminders: selectedReminders(),
    alerted: [],
    createdAt: Date.now(),
  };

  tasks.push(task);
  saveTasks();
  taskForm.reset();
  setDefaultTime();
  render();
});

enableAutoOpenBtn.addEventListener("click", () => {
  autoOpenWindow = window.open("", "concertTicketAutoOpen");

  if (!autoOpenWindow) {
    alert(text.autoOpenBlocked);
    return;
  }

  autoOpenWindow.document.title = text.autoOpenWaitingTitle;
  autoOpenWindow.document.body.innerHTML = `
    <main style="font-family: system-ui, sans-serif; padding: 28px; line-height: 1.7;">
      <h1 style="font-size: 22px;">${text.autoOpenWaitingTitle}</h1>
      <p>${text.autoOpenWaitingBody}</p>
    </main>
  `;
  enableAutoOpenBtn.textContent = text.autoOpenOn;
});

enableNotifyBtn.addEventListener("click", async () => {
  if (!("Notification" in window)) {
    alert(text.noNotification);
    return;
  }

  const permission = await Notification.requestPermission();
  enableNotifyBtn.textContent = permission === "granted" ? text.notificationOn : text.notificationButton;
});

openNowBtn.addEventListener("click", () => {
  if (activeAlarmUrl) {
    openTicketPage(activeAlarmUrl);
  }
});

closeDialogBtn.addEventListener("click", () => alarmDialog.close());
showIosHelpBtn.addEventListener("click", () => iosHelpDialog.showModal());
closeIosHelpBtn.addEventListener("click", () => iosHelpDialog.close());
countdownOpenBtn.addEventListener("click", () => {
  const nextTask = getNextTask();
  if (nextTask) openTicketPage(nextTask.url);
});

installAppBtn.addEventListener("click", async () => {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    updateInstallStatus();
    return;
  }
  iosHelpDialog.showModal();
});

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    return saved.map(normalizeTask);
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function setDefaultTime() {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 10);
  now.setSeconds(0, 0);
  timeInput.value = toDatetimeLocalValue(now);
}

function render() {
  tasks.sort((a, b) => new Date(a.time) - new Date(b.time));
  taskCount.textContent = `${tasks.length} ${text.taskCount}`;

  const nextTask = getNextTask();
  nextHint.textContent = nextTask
    ? `${text.nextPrefix}${nextTask.title}\uff0c${formatTime(nextTask.time)}`
    : text.noPending;

  renderCountdown(nextTask);

  if (!tasks.length) {
    taskList.innerHTML = `<div class="empty">${text.empty}</div>`;
    return;
  }

  taskList.innerHTML = tasks.map(renderTask).join("");
  taskList.querySelectorAll("[data-open]").forEach((button) => {
    button.addEventListener("click", () => {
      const task = tasks.find((item) => item.id === button.dataset.open);
      if (task) window.open(task.url, "_blank", "noopener");
    });
  });

  taskList.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      tasks = tasks.filter((item) => item.id !== button.dataset.delete);
      saveTasks();
      render();
    });
  });
}

function renderTask(task) {
  const timestamp = new Date(task.time).getTime();
  const isDue = timestamp <= Date.now();
  const status = isDue ? text.reminded : countdownText(timestamp);
  const levels = task.reminders
    .slice()
    .sort((a, b) => b - a)
    .map((offset) => (offset === 0 ? text.atSaleTime : `${offset}${text.minute}`))
    .join(" / ");

  return `
    <article class="task-item">
      <div class="task-main">
        <h3>${escapeHtml(task.title)}</h3>
        <div class="task-meta">
          <span>${formatTime(task.time)}</span>
          <span class="status ${isDue ? "due" : ""}">${status}</span>
          <span>${escapeHtml(task.url)}</span>
          <span>${text.reminderLevels}${levels}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="ghost" type="button" data-open="${task.id}">${text.open}</button>
        <button type="button" data-delete="${task.id}">${text.delete}</button>
      </div>
    </article>
  `;
}

function checkReminders() {
  let changed = false;

  tasks.forEach((task) => {
    const saleTime = new Date(task.time).getTime();
    const remaining = saleTime - Date.now();
    const eligible = task.reminders
      .filter((offset) => !task.alerted.includes(offset) && remaining <= offset * 60000)
      .sort((a, b) => a - b);

    if (!eligible.length) return;

    const offset = eligible[0];
    task.alerted.push(...task.reminders.filter((value) => value >= offset && !task.alerted.includes(value)));
    changed = true;
    triggerAlarm(task, offset);
  });

  if (changed) saveTasks();
  render();
}

function triggerAlarm(task, offset) {
  activeAlarmUrl = task.url;
  alarmTitle.textContent = task.title;
  alarmEyebrow.textContent = offset === 0 ? text.notificationTitle : text.preReminder;
  alarmTime.textContent =
    offset === 0
      ? `${formatTime(task.time)} ${text.alarmSuffix}`
      : `${offset} ${text.minutesUntil}\uff0c${formatTime(task.time)}`;
  playBeep();
  vibrate();
  showNotification(task, offset);
  if (offset === 0) openTicketPage(task.url);

  if (!alarmDialog.open) {
    alarmDialog.showModal();
  }
}

function openTicketPage(url) {
  if (autoOpenWindow && !autoOpenWindow.closed) {
    autoOpenWindow.location.href = url;
    autoOpenWindow.focus();
    return;
  }

  window.open(url, "_blank", "noopener");
}

function showNotification(task, offset) {
  if ("Notification" in window && Notification.permission === "granted") {
    const title = offset === 0 ? text.notificationTitle : `${offset} ${text.minutesUntil}`;
    const options = {
      body: offset === 0 ? `${task.title} ${text.notificationBody}` : `${task.title}\uff0c${formatTime(task.time)}`,
      icon: "./icons/icon-192.png",
      badge: "./icons/icon-192.png",
      data: { url: task.url },
    };

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.ready
        .then((registration) => registration.showNotification(title, options))
        .catch(() => new Notification(title, options));
    } else {
      new Notification(title, options);
    }
  }
}

function vibrate() {
  if ("vibrate" in navigator) navigator.vibrate([250, 120, 250]);
}

function playBeep() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const audioContext = new AudioContext();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = 880;
  gain.gain.setValueAtTime(0.001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.26, audioContext.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.7);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.72);
}

function normalizeUrl(value) {
  if (/^https?:\/\//i.test(value)) return value;
  return `https://${value}`;
}

function formatTime(value) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function countdownText(timestamp) {
  const diff = Math.max(0, timestamp - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) return `${days}${text.day} ${hours}${text.hour}${text.later}`;
  if (hours > 0) return `${hours}${text.hour} ${minutes}${text.minute}${text.later}`;
  if (minutes > 0) return `${minutes}${text.minute} ${seconds}${text.second}${text.later}`;
  return `${seconds}${text.second}${text.later}`;
}

function toDatetimeLocalValue(date) {
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 16);
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function selectedReminders() {
  const values = Array.from(document.querySelectorAll('input[name="reminder"]:checked')).map((input) =>
    Number(input.value),
  );
  return values.length ? values : [0];
}

function normalizeTask(task) {
  const reminders = Array.isArray(task.reminders) ? task.reminders : [30, 10, 5, 1, 0];
  return {
    ...task,
    reminders,
    alerted: Array.isArray(task.alerted) ? task.alerted : task.reminded ? reminders : [],
  };
}

function getNextTask() {
  return tasks.find((task) => new Date(task.time).getTime() > Date.now() - 10 * 60000) || null;
}

function renderCountdown(task) {
  if (!task) {
    countdownTitle.textContent = text.noCountdown;
    countdownDate.textContent = text.countdownEmpty;
    countdownClock.textContent = "--:--:--";
    countdownOpenBtn.hidden = true;
    return;
  }

  const timestamp = new Date(task.time).getTime();
  countdownTitle.textContent = task.title;
  countdownDate.textContent = formatTime(task.time);
  countdownClock.textContent = largeCountdownText(timestamp);
  countdownOpenBtn.hidden = false;
}

function largeCountdownText(timestamp) {
  const totalSeconds = Math.max(0, Math.floor((timestamp - Date.now()) / 1000));
  if (totalSeconds === 0) return text.saleStarted;
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const clock = [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
  return days > 0 ? `${days}${text.day} ${clock}` : clock;
}

function setupPwa() {
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    updateInstallStatus();
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    updateInstallStatus();
  });

  updateInstallStatus();
}

function updateInstallStatus() {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if (standalone) {
    installStatus.textContent = text.installed;
    installAppBtn.hidden = true;
    showIosHelpBtn.hidden = true;
    return;
  }

  installStatus.textContent = deferredInstallPrompt ? text.installReady : text.iosInstall;
}
