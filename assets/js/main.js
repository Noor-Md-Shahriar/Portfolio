/* ==========================================================================
   Noor Mohammad Shahriar — portfolio interactions
   Vanilla JS, no dependencies.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------- theme --------------------------------- */
  var themeButtons = [
    document.getElementById("theme-toggle"),
    document.getElementById("theme-toggle-mobile")
  ].filter(Boolean);

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    var isDark = theme === "dark";

    themeButtons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(isDark));
      var use = btn.querySelector("use");
      if (use) use.setAttribute("href", isDark ? "#i-sun" : "#i-moon");
      btn.title = isDark ? "Switch to light mode" : "Switch to dark mode";
    });

    var label = document.getElementById("theme-label");
    if (label) label.textContent = isDark ? "Light Mode" : "Dark Mode";

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#0e1120" : "#eaedf9");

    if (persist) {
      try { localStorage.setItem("portfolio-theme", theme); } catch (e) {}
    }
  }

  var saved = null;
  try { saved = localStorage.getItem("portfolio-theme"); } catch (e) {}
  var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"), false);

  themeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next, true);
    });
  });

  /* ------------------------------- drawer -------------------------------- */
  var openBtn = document.getElementById("drawer-open");
  var sidebar = document.getElementById("sidebar");
  var scrim = document.getElementById("scrim");

  function setDrawer(open) {
    document.body.classList.toggle("drawer-open", open);
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    if (scrim) scrim.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    if (open && sidebar) {
      var first = sidebar.querySelector("a, button");
      if (first) first.focus({ preventScroll: true });
    }
  }

  if (openBtn && scrim) {
    openBtn.addEventListener("click", function () {
      setDrawer(!document.body.classList.contains("drawer-open"));
    });
    scrim.addEventListener("click", function () { setDrawer(false); });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("drawer-open")) {
        setDrawer(false);
        openBtn.focus();
      }
    });

    sidebar.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function () { setDrawer(false); });
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024 && document.body.classList.contains("drawer-open")) {
        setDrawer(false);
      }
    });
  }

  /* ---------------------------- scroll spy -------------------------------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var linkFor = {};
  navLinks.forEach(function (link) {
    linkFor[link.getAttribute("href").slice(1)] = link;
  });

  var progress = document.getElementById("progress");
  var toTop = document.getElementById("to-top");
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      var height = document.documentElement.scrollHeight - window.innerHeight;

      if (progress) {
        progress.style.transform = "scaleX(" + (height > 0 ? Math.min(y / height, 1) : 0) + ")";
      }

      if (toTop) {
        toTop.classList.toggle("is-visible", y > 640);
      }

      var current = null;
      for (var i = 0; i < sections.length; i++) {
        var section = sections[i];
        if (section.getBoundingClientRect().top <= window.innerHeight * 0.32) {
          current = section.id;
        }
      }
      if (!current) current = sections.length ? sections[0].id : null;

      navLinks.forEach(function (link) {
        var isActive = link.getAttribute("href") === "#" + current;
        link.classList.toggle("is-active", isActive);
        if (isActive) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });

      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ------------------------------ reveal ---------------------------------- */
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -40px 0px" });

    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-in"); });
  }

  /* --------------------------- expandable lists --------------------------- */
  document.querySelectorAll("[data-more]").forEach(function (button) {
    var initialLabel = button.textContent.trim();
    button.setAttribute("data-label", initialLabel);

    var scope = button.getAttribute("data-scope");
    var container = scope
      ? button.closest("section")
      : document.getElementById(button.getAttribute("data-more"));

    if (!container) return;

    var selector = scope ? scope + " .extra" : ".extra";
    var extras = container.querySelectorAll(selector);

    /* collapsed by default */
    extras.forEach(function (item) { item.classList.add("is-hidden"); });

    button.addEventListener("click", function () {
      var expanded = button.getAttribute("aria-expanded") === "true";
      var next = !expanded;

      extras.forEach(function (item) {
        item.classList.toggle("is-hidden", !next);
      });

      button.setAttribute("aria-expanded", String(next));
      button.innerHTML = (next ? "Show fewer" : initialLabel) +
        ' <svg aria-hidden="true"><use href="#i-down"/></svg>';
    });
  });

  /* ------------------------------- year ----------------------------------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
