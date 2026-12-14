/* Nightfall Studio — light interactions, no dependencies */
(function () {
  "use strict";

  var root = document.documentElement;

  /* ---------- Theme ---------- */
  var STORAGE_KEY = "nf-theme";
  var toggle = document.querySelector(".theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyThemeMeta() {
    if (themeMeta) {
      themeMeta.setAttribute(
        "content",
        root.classList.contains("dark") ? "#0d1014" : "#f9fafc"
      );
    }
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      var isDark = root.classList.toggle("dark");
      try {
        localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
      } catch (e) {}
      applyThemeMeta();
    });
  }
  applyThemeMeta();

  /* ---------- Header shadow ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 6);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-toggle");
  if (menuBtn) {
    var closeMenu = function () {
      document.body.classList.remove("menu-open");
      menuBtn.setAttribute("aria-expanded", "false");
    };

    menuBtn.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    Array.prototype.forEach.call(
      document.querySelectorAll(".nav a"),
      function (link) {
        link.addEventListener("click", closeMenu);
      }
    );

    document.addEventListener("click", function (event) {
      if (
        document.body.classList.contains("menu-open") &&
        !event.target.closest(".site-header")
      ) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(
    document.querySelectorAll(".reveal")
  );

  // Stagger siblings that share a parent.
  var counters = new WeakMap();
  revealEls.forEach(function (el) {
    var parent = el.parentNode;
    var index = counters.get(parent) || 0;
    counters.set(parent, index + 1);
    el.style.setProperty("--delay", Math.min(index, 4) * 70 + "ms");
  });

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("in");
    });
  }

  // Safety net for anchor jumps and very fast scrolling: mark anything that
  // is already at or above the viewport bottom, even if the observer missed it.
  function revealPassed() {
    var limit = window.innerHeight * 0.98;
    revealEls.forEach(function (el) {
      if (
        !el.classList.contains("in") &&
        el.getBoundingClientRect().top < limit
      ) {
        el.classList.add("in");
      }
    });
  }
  window.addEventListener("scroll", revealPassed, { passive: true });
  window.addEventListener("resize", revealPassed);
  revealPassed();

  /* ---------- Quotes carousel ---------- */
  var track = document.querySelector(".quotes");
  var prevBtn = document.querySelector("[data-quotes-prev]");
  var nextBtn = document.querySelector("[data-quotes-next]");

  if (track && prevBtn && nextBtn) {
    var step = function () {
      var card = track.querySelector(".quote");
      if (!card) return track.clientWidth;
      var gap = parseFloat(getComputedStyle(track).columnGap || "14") || 14;
      return card.getBoundingClientRect().width + gap;
    };

    var updateButtons = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      prevBtn.disabled = track.scrollLeft <= 2;
      nextBtn.disabled = track.scrollLeft >= max;
    };

    prevBtn.addEventListener("click", function () {
      track.scrollBy({ left: -step(), behavior: "smooth" });
    });
    nextBtn.addEventListener("click", function () {
      track.scrollBy({ left: step(), behavior: "smooth" });
    });
    track.addEventListener("scroll", updateButtons, { passive: true });
    window.addEventListener("resize", updateButtons);
    updateButtons();
  }

  /* ---------- FAQ: one open at a time ---------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll(".faq details"));
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
