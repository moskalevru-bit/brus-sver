(function () {
  "use strict";

  var header = document.getElementById("header");
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  var dock = document.getElementById("dock");
  var dockToggle = document.getElementById("dockToggle");

  /* ---------- Шапка: тень при прокрутке ---------- */
  var onScroll = function () {
    if (!header) return;
    header.classList.toggle("is-stuck", window.scrollY > 12);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Меню на телефоне ---------- */
  function closeNav() {
    if (!nav) return;
    nav.classList.remove("is-open");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
  }
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1000) closeNav();
    });
  }

  /* ---------- Появление блоков ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Подсказка ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = null;
  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.hidden = false;
    /* перезапуск анимации */
    void toast.offsetWidth;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-show");
      setTimeout(function () { toast.hidden = true; }, 260);
    }, 4200);
  }

  /* ---------- Фильтр проектов ---------- */
  var chips = document.querySelectorAll(".chip");
  var houses = document.querySelectorAll(".house");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) {
        c.classList.remove("is-active");
        c.setAttribute("aria-pressed", "false");
      });
      chip.classList.add("is-active");
      chip.setAttribute("aria-pressed", "true");
      var filter = chip.getAttribute("data-filter");
      houses.forEach(function (house) {
        var match = filter === "all" || house.getAttribute("data-size") === filter;
        house.classList.toggle("is-hidden", !match);
      });
    });
  });

  /* ---------- Кнопки «хочу такой дом» и «считать вариант» ---------- */
  var comment = document.getElementById("f-comment");
  var nameField = document.getElementById("f-name");
  var form = document.getElementById("leadForm");
  function fillAndGo(text) {
    if (comment) comment.value = text;
    if (form && form.classList.contains("is-sent")) {
      form.classList.remove("is-sent");
      var ok = document.getElementById("formOk");
      if (ok) ok.hidden = true;
    }
    var target = document.getElementById("zayavka");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(function () {
      if (nameField) nameField.focus({ preventScroll: true });
    }, 450);
  }
  document.querySelectorAll("[data-project]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      fillAndGo("Интересует проект «" + btn.getAttribute("data-project") + "». Расскажите про сроки и цену.");
      showToast("Проект подставлен в заявку - осталось имя и телефон");
    });
  });
  document.querySelectorAll("[data-pack]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      fillAndGo("Интересует комплектация «" + btn.getAttribute("data-pack") + "».");
      showToast("Комплектация подставлена в заявку");
    });
  });

  /* ---------- Вопросы ---------- */
  document.querySelectorAll(".faq__item").forEach(function (item) {
    var btn = item.querySelector(".faq__q");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- Маска телефона ---------- */
  var phone = document.getElementById("f-phone");
  function formatPhone(value) {
    var digits = value.replace(/\D/g, "");
    if (digits.charAt(0) === "8") digits = "7" + digits.slice(1);
    if (digits.charAt(0) !== "7") digits = "7" + digits;
    digits = digits.slice(0, 11);
    var out = "+7";
    if (digits.length > 1) out += " " + digits.slice(1, 4);
    if (digits.length >= 5) out += " " + digits.slice(4, 7);
    if (digits.length >= 8) out += "-" + digits.slice(7, 9);
    if (digits.length >= 10) out += "-" + digits.slice(9, 11);
    return out;
  }
  if (phone) {
    phone.addEventListener("input", function () {
      var digits = phone.value.replace(/\D/g, "");
      if (!digits) { phone.value = ""; return; }
      phone.value = formatPhone(phone.value);
    });
    phone.addEventListener("focus", function () {
      if (!phone.value) phone.value = "+7 ";
    });
    phone.addEventListener("blur", function () {
      if (phone.value.replace(/\D/g, "").length <= 1) phone.value = "";
    });
  }

  /* ---------- Отправка формы (демо) ---------- */
  function setError(wrapId, hintId, hasError) {
    var wrap = document.getElementById(wrapId);
    var hint = document.getElementById(hintId);
    if (wrap) wrap.classList.toggle("field-error", hasError);
    if (hint) hint.hidden = !hasError;
  }
  if (form) {
    var nameInput = document.getElementById("f-name");
    var phoneInput = document.getElementById("f-phone");
    var consent = document.getElementById("f-consent");
    var ok = document.getElementById("formOk");

    nameInput.addEventListener("input", function () { setError("fields-name", "err-name", false); });
    phoneInput.addEventListener("input", function () { setError("fields-phone", "err-phone", false); });
    consent.addEventListener("change", function () { setError("fields-consent", "err-consent", false); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var badge = 0;
      var nameOk = nameInput.value.trim().length >= 2;
      setError("fields-name", "err-name", !nameOk);
      if (!nameOk) badge++;

      var digits = phoneInput.value.replace(/\D/g, "");
      var phoneOk = digits.length === 11 && digits.charAt(0) === "7";
      setError("fields-phone", "err-phone", !phoneOk);
      if (!phoneOk) badge++;

      var consentOk = consent.checked;
      setError("fields-consent", "err-consent", !consentOk);
      if (!consentOk) badge++;

      if (badge > 0) {
        var firstError = form.querySelector(".field-error input, .field-error textarea, .field-error .checkbox input");
        if (firstError) firstError.focus();
        showToast("Проверьте поля, отмеченные красным");
        return;
      }
      form.classList.add("is-sent");
      ok.hidden = false;
      ok.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  /* ---------- Мессенджеры: в демо никуда не уходят ---------- */
  document.querySelectorAll("[data-msgr]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      showToast("Демо: здесь откроется чат в " + link.getAttribute("data-msgr") + ". В рабочей версии - реальный аккаунт компании.");
    });
  });

  /* ---------- Док мессенджеров ---------- */
  if (dock && dockToggle) {
    var setDock = function (open) {
      dock.classList.toggle("is-open", open);
      dockToggle.setAttribute("aria-expanded", open ? "true" : "false");
      dockToggle.setAttribute("aria-label", open ? "Скрыть мессенджеры" : "Открыть мессенджеры");
    };
    setDock(window.innerWidth > 1000);
    dockToggle.addEventListener("click", function () {
      setDock(!dock.classList.contains("is-open"));
    });
  }

  /* ---------- Лист мессенджеров на телефоне ---------- */
  var sheet = document.getElementById("sheet");
  var mbarMsgr = document.getElementById("mbarMsgr");
  var sheetClose = document.getElementById("sheetClose");
  function openSheet() {
    if (!sheet) return;
    sheet.hidden = false;
    document.body.style.overflow = "hidden";
    if (sheetClose) sheetClose.focus();
  }
  function closeSheet() {
    if (!sheet) return;
    sheet.hidden = true;
    document.body.style.overflow = "";
  }
  if (mbarMsgr) mbarMsgr.addEventListener("click", openSheet);
  if (sheetClose) sheetClose.addEventListener("click", closeSheet);
  if (sheet) {
    sheet.addEventListener("click", function (e) {
      if (e.target === sheet || e.target.closest("[data-msgr]")) closeSheet();
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeSheet();
    });
  }

  /* ---------- cookies ---------- */
  var cookieBox = document.getElementById("cookie");
  var COOKIE_KEY = "sever_cookie_choice";
  function hideCookie() {
    if (!cookieBox) return;
    cookieBox.classList.remove("is-show");
    setTimeout(function () { cookieBox.hidden = true; }, 300);
  }
  function rememberCookie(choice) {
    try { localStorage.setItem(COOKIE_KEY, choice); } catch (err) { /* приватный режим */ }
    hideCookie();
    showToast(choice === "all"
      ? "Спасибо! Счётчиков на сайте нет, но выбор сохранён"
      : "Оставили только необходимые cookies");
  }
  function showCookie() {
    if (!cookieBox) return;
    cookieBox.hidden = false;
    void cookieBox.offsetWidth;
    cookieBox.classList.add("is-show");
  }
  var cookieStored = false;
  try { cookieStored = !!localStorage.getItem(COOKIE_KEY); } catch (err) { cookieStored = false; }
  if (cookieBox && !cookieStored) {
    setTimeout(showCookie, 1400);
  }
  var cookieAll = document.getElementById("cookieAll");
  var cookieNecessary = document.getElementById("cookieNecessary");
  if (cookieAll) cookieAll.addEventListener("click", function () { rememberCookie("all"); });
  if (cookieNecessary) cookieNecessary.addEventListener("click", function () { rememberCookie("necessary"); });
  var cookieAgain = document.getElementById("cookieAgain");
  if (cookieAgain && cookieBox) {
    cookieAgain.addEventListener("click", function () {
      try { localStorage.removeItem(COOKIE_KEY); } catch (err) { /* ignore */ }
      showCookie();
    });
  }

  /* ---------- Просмотр фото ---------- */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxCap = document.getElementById("lightboxCap");
  var shots = Array.prototype.slice.call(document.querySelectorAll(".shot"));
  var current = 0;

  function paintShot(index) {
    var shot = shots[index];
    if (!shot) return;
    var img = shot.querySelector("img");
    var cap = shot.querySelector(".shot__cap");
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || "";
    lightboxCap.textContent = cap ? cap.textContent.trim() : "";
  }
  function openLightbox(index) {
    if (!lightbox) return;
    current = index;
    paintShot(current);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("lightboxClose").focus();
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (shots[current]) {
      var btn = shots[current].querySelector(".shot__btn");
      if (btn) btn.focus();
    }
  }
  function stepLightbox(delta) {
    current = (current + delta + shots.length) % shots.length;
    paintShot(current);
  }
  shots.forEach(function (shot, index) {
    var btn = shot.querySelector(".shot__btn");
    if (btn) btn.addEventListener("click", function () { openLightbox(index); });
  });
  if (lightbox) {
    document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
    document.getElementById("lightboxPrev").addEventListener("click", function () { stepLightbox(-1); });
    document.getElementById("lightboxNext").addEventListener("click", function () { stepLightbox(1); });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    window.addEventListener("keydown", function (e) {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  }
})();
