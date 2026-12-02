/* =========================================================
   相簿大掃除 — script.js（純原生 Vanilla JS，ES6+）
   功能：平滑錨點滾動、手機選單、承諾表單防呆攔截、
        連署計數器即時 +1、自訂感謝視窗、同儕聲援留言卡片
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const MILESTONE = 1300;

  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const form = document.getElementById("pledge-form");
  const counterEl = document.getElementById("pledge-counter");
  const counterFill = document.getElementById("counter-fill");
  const wall = document.getElementById("wall");
  const modal = document.getElementById("thanks-modal");
  const modalMessage = document.getElementById("thanks-message");
  const modalClose = document.getElementById("thanks-close");

  let count = Number(counterEl.dataset.base) || 0;

  /* ---------- 1. 平滑錨點滾動 ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      const target = targetId.length > 1 ? document.querySelector(targetId) : null;
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      closeMenu();
    });
  });

  /* ---------- 2. 手機版選單開合 ---------- */
  function closeMenu() {
    navMenu.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.textContent = "選單";
  }

  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.textContent = isOpen ? "關閉" : "選單";
  });

  /* ---------- 3. 計數器顯示 ---------- */
  function renderCounter(animate) {
    counterEl.textContent = count.toLocaleString("zh-TW");
    const percent = Math.min((count / MILESTONE) * 100, 100);
    counterFill.style.width = `${percent}%`;
    if (animate) {
      counterEl.classList.remove("is-bump");
      void counterEl.offsetWidth; // 重新觸發動畫
      counterEl.classList.add("is-bump");
    }
  }
  renderCounter(false);

  /* ---------- 4. 表單防呆驗證 ---------- */
  const rules = [
    {
      input: form.elements.nickname,
      errorEl: document.getElementById("nickname-error"),
      check: (el) => el.value.trim().length > 0,
      message: "請留下你的暱稱，讓夥伴知道你也加入了。",
    },
    {
      input: form.elements.identity,
      errorEl: document.getElementById("identity-error"),
      check: (el) => el.value !== "",
      message: "請選擇你的身分。",
    },
    {
      input: form.elements.promise,
      errorEl: document.getElementById("promise-error"),
      check: (el) => el.checked,
      message: "勾選承諾，才算正式開始 7 日挑戰喔！",
    },
  ];

  function validate() {
    let firstInvalid = null;
    rules.forEach(({ input, errorEl, check, message }) => {
      const ok = check(input);
      errorEl.textContent = ok ? "" : message;
      input.closest(".field").classList.toggle("is-invalid", !ok);
      if (!ok && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) firstInvalid.focus();
    return firstInvalid === null;
  }

  rules.forEach(({ input, errorEl, check }) => {
    const eventName = input.type === "checkbox" || input.tagName === "SELECT" ? "change" : "input";
    input.addEventListener(eventName, () => {
      if (check(input)) {
        errorEl.textContent = "";
        input.closest(".field").classList.remove("is-invalid");
      }
    });
  });

  /* ---------- 5. 新增聲援卡片（使用 textContent 防止注入） ---------- */
  function addWallCard(nickname, identity) {
    const card = document.createElement("li");
    card.className = "card card--msg card--new";

    const text = document.createElement("p");
    text.textContent = "「我剛承諾 7 日相簿排毒，今天先刪 10 張！」";

    const author = document.createElement("p");
    author.className = "card__author";
    author.textContent = `— ${identity} ${nickname}`;

    card.append(text, author);
    wall.prepend(card);
  }

  /* ---------- 6. 感謝視窗 ---------- */
  function openModal(nickname) {
    modalMessage.textContent = `謝謝你，${nickname}！你是第 ${count.toLocaleString("zh-TW")} 位數位減碳行動者。`;
    modal.hidden = false;
    modalClose.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.getElementById("social-proof").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });

  /* ---------- 7. 表單提交攔截 ---------- */
  form.addEventListener("submit", (event) => {
    event.preventDefault(); // 防止頁面跳轉刷新
    if (!validate()) return;

    const nickname = form.elements.nickname.value.trim();
    const identity = form.elements.identity.value;

    count += 1;
    renderCounter(true);
    addWallCard(nickname, identity);
    form.reset();
    openModal(nickname);
  });

  console.log("相簿大掃除：三檔案連動成功！");
});
