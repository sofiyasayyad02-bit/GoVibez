/* ============================================================
   GoVibez — Shared UI enhancements
   ============================================================ */
(function () {
  "use strict";

  var doc = document;

  /* ---------- Navbar: shadow on scroll ---------- */
  var header = doc.querySelector(".gv-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Active nav link ---------- */
  var page = location.pathname.split("/").pop().toLowerCase() || "index.html";
  doc.querySelectorAll(".gv-navbar .nav-link[href]").forEach(function (link) {
    var href = (link.getAttribute("href") || "").split("/").pop().toLowerCase();
    if (href && href === page) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  var signupForm = doc.querySelector("#signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", function (event) {
      event.preventDefault();
      window.location.assign("signin.html");
    });
  }

  var signinForm = doc.querySelector("#signinForm");
  if (signinForm) {
    signinForm.addEventListener("submit", function (event) {
      event.preventDefault();
      window.location.assign("index.html");
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = doc.querySelectorAll(".gv-reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("gv-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("gv-visible"); });
  }

  /* ---------- Animated counters ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count") || "0");
    var decimals = parseInt(el.getAttribute("data-count-decimals") || "0", 10);
    var prefix = el.getAttribute("data-count-prefix") || "";
    var suffix = el.getAttribute("data-count-suffix") || "";
    var dur = 1600;
    var start = null;

    function fmt(v) {
      var n = decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString("en-IN");
      return prefix + n + suffix;
    }
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = fmt(target);
    }
    requestAnimationFrame(step);
  }

  var counters = doc.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- Destination / package filtering ---------- */
  // Chips: .gv-chip[data-filter]  |  Items: .gv-item[data-cat][data-name]
  // Search: #gvSearch (optional)
  doc.querySelectorAll("[data-gv-filter]").forEach(function (group) {
    var scope = group.getAttribute("data-gv-filter");
    var root = scope ? doc.querySelector(scope) : group;
    if (!root) return;

    var items = Array.prototype.slice.call(root.querySelectorAll(".gv-item"));
    var chips = Array.prototype.slice.call(group.querySelectorAll(".gv-chip[data-filter]"));
    var search = root.querySelector("#gvSearch");
    var empty = root.querySelector(".gv-no-results");
    var state = { cat: "all", q: "" };

    function apply() {
      var shown = 0;
      items.forEach(function (item) {
        var cats = " " + (item.getAttribute("data-cat") || "") + " ";
        var name = (item.getAttribute("data-name") || "").toLowerCase();
        var okCat = state.cat === "all" || cats.indexOf(" " + state.cat + " ") !== -1;
        var okQ = !state.q || name.indexOf(state.q) !== -1;
        var show = okCat && okQ;
        item.classList.toggle("d-none", !show);
        if (show) shown++;
      });
      if (empty) empty.classList.toggle("d-none", shown !== 0);
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("active"); });
        chip.classList.add("active");
        state.cat = chip.getAttribute("data-filter") || "all";
        apply();
      });
    });

    if (search) {
      search.addEventListener("input", function () {
        state.q = search.value.trim().toLowerCase();
        apply();
      });
    }
    apply();
  });

  /* ---------- Booking dialog ---------- */
  var dialog = doc.getElementById("bookingDialog");
  var form = doc.getElementById("bookingForm");
  var success = doc.getElementById("bookingSuccess");

  function fillDialog(btn) {
    if (!dialog) return;
    var nameEl = doc.getElementById("bkPkgName");
    var metaEl = doc.getElementById("bkPkgMeta");
    var priceEl = doc.getElementById("bkPkgPrice");
    if (nameEl) nameEl.textContent = btn.getAttribute("data-name") || "Selected Package";
    if (metaEl) metaEl.textContent = btn.getAttribute("data-meta") || "";
    if (priceEl) priceEl.textContent = btn.getAttribute("data-price") || "";
    var destSel = doc.getElementById("bkDestination");
    if (destSel && btn.getAttribute("data-dest")) {
      for (var i = 0; i < destSel.options.length; i++) {
        if (destSel.options[i].value === btn.getAttribute("data-dest")) {
          destSel.selectedIndex = i;
          break;
        }
      }
    }
  }

  doc.querySelectorAll(".gv-book-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { fillDialog(btn); });
  });

  function resetBooking() {
    if (!form || !success) return;
    form.classList.remove("d-none");
    success.classList.add("d-none");
    form.reset();
    var ref = doc.getElementById("bkRef");
    if (ref) ref.textContent = "";
  }

  if (dialog) {
    dialog.addEventListener("close", resetBooking);
    dialog.addEventListener("cancel", resetBooking);
    dialog.addEventListener("hidden.bs.dialog", resetBooking);
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.querySelector("#bkName");
      var email = form.querySelector("#bkEmail");
      var dest = form.querySelector("#bkDestination");
      var ok = true;
      [name, email, dest].forEach(function (f) {
        if (f && !f.value.trim()) { f.classList.add("is-invalid"); ok = false; }
        else if (f) f.classList.remove("is-invalid");
      });
      if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        email.classList.add("is-invalid");
        ok = false;
      }
      if (!ok) return;

      if (success) {
        var refEl = doc.getElementById("bkRef");
        if (refEl) {
          refEl.textContent = "GV-" + Math.floor(100000 + Math.random() * 900000);
        }
        form.classList.add("d-none");
        success.classList.remove("d-none");
      }
    });
    // clear invalid state while typing
    form.querySelectorAll(".form-control, select").forEach(function (f) {
      f.addEventListener("input", function () { f.classList.remove("is-invalid"); });
      f.addEventListener("change", function () { f.classList.remove("is-invalid"); });
    });
  }

  /* ---------- Reset buttons (booking page / contact page) ---------- */
  doc.querySelectorAll("[data-gv-reset-booking]").forEach(function (btn) {
    btn.addEventListener("click", resetBooking);
  });

  /* ---------- Contact form ---------- */
  var contactForm = doc.getElementById("contactForm");
  var contactSuccess = doc.getElementById("contactSuccess");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = contactForm.querySelector("#ctName");
      var email = contactForm.querySelector("#ctEmail");
      var message = contactForm.querySelector("#ctMessage");
      var ok = true;
      [name, email, message].forEach(function (f) {
        if (f && !f.value.trim()) { f.classList.add("is-invalid"); ok = false; }
        else if (f) f.classList.remove("is-invalid");
      });
      if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        email.classList.add("is-invalid");
        ok = false;
      }
      if (!ok) return;
      if (contactSuccess) {
        contactForm.classList.add("d-none");
        contactSuccess.classList.remove("d-none");
      }
    });
    contactForm.querySelectorAll(".form-control").forEach(function (f) {
      f.addEventListener("input", function () { f.classList.remove("is-invalid"); });
      f.addEventListener("change", function () { f.classList.remove("is-invalid"); });
    });
  }
  doc.querySelectorAll("[data-gv-reset-contact]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!contactForm || !contactSuccess) return;
      contactForm.classList.remove("d-none");
      contactSuccess.classList.add("d-none");
      contactForm.reset();
    });
  });

  /* ---------- Footer year ---------- */
  doc.querySelectorAll("[data-gv-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();

