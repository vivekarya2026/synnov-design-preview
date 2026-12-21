/* Synnov Group: photo carousels (auto rotating, pausable) and flip cards. No cookies, no network. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $$(s, c) {
    return Array.prototype.slice.call((c || document).querySelectorAll(s));
  }

  $$("[data-fcar]").forEach(function (root) {
    var imgs = $$(".fcar-stage img", root),
      dots = $$("[data-dot]", root),
      pause = root.querySelector("[data-pause]"),
      interval = parseInt(root.getAttribute("data-interval"), 10) || 3000,
      i = 0,
      paused = !!reduce;
    function show(n) {
      i = (n + imgs.length) % imgs.length;
      imgs.forEach(function (im, k) {
        im.classList.toggle("on", k === i);
      });
      dots.forEach(function (d, k) {
        if (k === i) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
    }
    function hold(on) {
      root.classList.toggle("is-hold", on);
    }
    function setPaused(p) {
      paused = p;
      root.classList.toggle("is-paused", p);
      if (pause) pause.setAttribute("aria-label", p ? "Play photo rotation" : "Pause photo rotation");
    }
    root.style.setProperty("--fcar-int", interval + "ms");
    /* the progress fill on the active dot drives the timing, so pause and hover stay in sync */
    root.addEventListener("animationend", function (e) {
      if (e.animationName === "fcar-fill" && !paused && imgs.length > 1) show(i + 1);
    });
    dots.forEach(function (d, k) {
      d.addEventListener("click", function () {
        show(k);
      });
    });
    if (pause)
      pause.addEventListener("click", function () {
        setPaused(!paused);
      });
    root.addEventListener("mouseenter", function () { hold(true); });
    root.addEventListener("mouseleave", function () { hold(false); });
    root.addEventListener("focusin", function () { hold(true); });
    root.addEventListener("focusout", function () { hold(false); });
    var tx = null;
    root.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx;
      tx = null;
      if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          hold(!e.isIntersecting);
        });
      }).observe(root);
    }
    setPaused(paused);
  });

  $$("[data-flip]").forEach(function (card) {
    var btn = card.querySelector(".flip-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var on = !card.classList.contains("is-flipped");
      card.classList.toggle("is-flipped", on);
      btn.setAttribute("aria-expanded", on ? "true" : "false");
    });
  });

  $$("[data-tabs]").forEach(function (root) {
    var btns = $$("[data-tab]", root), items = $$(".ao-tags li", root);
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-tab");
        btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        items.forEach(function (li) { li.hidden = k !== "all" && li.getAttribute("data-g") !== k; });
      });
    });
  });
})();
