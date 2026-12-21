/* Synnov Group v3 inner page behaviour. Modules are keyed by body[data-page]. Every module tolerates missing elements. No cookies, no network. */
(function () {
  var doc = document.documentElement,
    body = document.body;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) {
    return (c || document).querySelector(s);
  };
  var $$ = function (s, c) {
    return Array.prototype.slice.call((c || document).querySelectorAll(s));
  };

  /* ---------- projects: filter, search and pages (12 per page, newest first) ---------- */
  function projects() {
    var bar = $("[data-filter-bar]"),
      grid = $("[data-grid]");
    if (!bar || !grid) return;
    var PER = 12;
    var cards = $$(".pcard", grid),
      btns = $$("[data-filter]", bar),
      search = $("[data-search]", bar),
      count = $("[data-count]"),
      empty = $("[data-empty]"),
      pager = $("[data-pager]");
    var keys = btns.map(function (b) {
      return b.getAttribute("data-filter");
    });
    var label = function (k) {
      var b = btns.filter(function (x) {
        return x.getAttribute("data-filter") === k;
      })[0];
      return b ? b.textContent : k;
    };
    /* Newest first: sort by data-added (YYYY-MM-DD) descending. Ties keep their original order,
       so a project added later with a newer date always appears at the top. */
    var ordered = cards
      .map(function (c, i) {
        return { c: c, i: i, d: c.getAttribute("data-added") || "0" };
      })
      .sort(function (x, y) {
        return x.d < y.d ? 1 : x.d > y.d ? -1 : x.i - y.i;
      });
    ordered.forEach(function (o) {
      grid.appendChild(o.c);
    });
    cards = ordered.map(function (o) {
      return o.c;
    });

    var state = { sector: "all", q: "", page: 1 };
    function readUrl() {
      try {
        var sp = new URL(location.href).searchParams;
        state.sector = sp.get("sector") || "all";
        state.q = (sp.get("q") || "").trim();
        state.page = parseInt(sp.get("page"), 10) || 1;
      } catch (e) {}
      if (keys.indexOf(state.sector) < 0) state.sector = "all";
      if (search) search.value = state.q;
    }
    function writeUrl(push) {
      try {
        var u = new URL(location.href);
        var set = function (k, v, on) {
          if (on) u.searchParams.set(k, v);
          else u.searchParams.delete(k);
        };
        set("sector", state.sector, state.sector !== "all");
        set("q", state.q, !!state.q);
        set("page", state.page, state.page > 1);
        history[push ? "pushState" : "replaceState"](null, "", u.pathname + u.search + u.hash);
      } catch (e) {}
    }
    function match(c) {
      if (state.sector !== "all" && c.getAttribute("data-sector") !== state.sector) return false;
      if (state.q && (c.getAttribute("data-q") || "").indexOf(state.q.toLowerCase()) < 0) return false;
      return true;
    }
    function buildPager(pages) {
      if (!pager) return;
      pager.innerHTML = "";
      pager.hidden = pages <= 1;
      if (pages <= 1) return;
      var add = function (txt, page, opts) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = txt;
        b.setAttribute("data-page", page);
        if (opts && opts.label) b.setAttribute("aria-label", opts.label);
        if (opts && opts.disabled) b.disabled = true;
        if (opts && opts.current) b.setAttribute("aria-current", "page");
        pager.appendChild(b);
      };
      add("Previous", state.page - 1, { disabled: state.page === 1, label: "Previous page" });
      var show = [];
      for (var n = 1; n <= pages; n++) {
        if (pages <= 7 || n === 1 || n === pages || Math.abs(n - state.page) <= 1) show.push(n);
      }
      var last = 0;
      show.forEach(function (n) {
        if (last && n - last > 1) {
          var g = document.createElement("span");
          g.className = "pager-gap";
          g.textContent = "…";
          g.setAttribute("aria-hidden", "true");
          pager.appendChild(g);
        }
        add(String(n), n, { current: n === state.page, label: "Page " + n });
        last = n;
      });
      add("Next", state.page + 1, { disabled: state.page === pages, label: "Next page" });
    }
    function render(opts) {
      opts = opts || {};
      var list = cards.filter(match);
      var pages = Math.max(1, Math.ceil(list.length / PER));
      state.page = Math.min(Math.max(1, state.page), pages);
      var from = (state.page - 1) * PER,
        to = from + PER;
      cards.forEach(function (c) {
        c.hidden = true;
      });
      var vis = [];
      list.forEach(function (c, i) {
        if (i >= from && i < to) {
          c.hidden = false;
          c.style.opacity = "1";
          c.style.transform = "";
          vis.push(c);
        }
      });
      btns.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-filter") === state.sector ? "true" : "false");
      });
      var total = list.length;
      if (count) {
        count.textContent = total
          ? "Showing " +
            (from + 1) +
            " to " +
            Math.min(to, total) +
            " of " +
            total +
            (state.sector === "all" ? "" : " " + label(state.sector)) +
            " project" +
            (total === 1 ? "" : "s") +
            (state.q ? " matching \u201c" + state.q + "\u201d" : "")
          : "No projects found";
      }
      if (empty) empty.hidden = total !== 0;
      buildPager(pages);
      if (opts.animate && window.gsap && !reduce) {
        gsap.fromTo(
          vis,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.04,
            ease: "power3.out",
            overwrite: true,
            clearProps: "transform",
          },
        );
      }
      if (opts.scroll) {
        var top = bar.getBoundingClientRect().top + window.pageYOffset - 120;
        window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
        if (count) {
          count.setAttribute("tabindex", "-1");
          count.focus({ preventScroll: true });
        }
      }
      if (window.ScrollTrigger)
        setTimeout(function () {
          ScrollTrigger.refresh();
        }, 80);
    }
    bar.hidden = false;
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        state.sector = b.getAttribute("data-filter");
        state.page = 1;
        writeUrl(true);
        render({ animate: true });
      });
    });
    var timer;
    if (search)
      search.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          state.q = search.value.trim();
          state.page = 1;
          writeUrl(false);
          render({ animate: true });
        }, 160);
      });
    if (pager)
      pager.addEventListener("click", function (e) {
        var t = e.target.closest("button[data-page]");
        if (!t || t.disabled) return;
        state.page = parseInt(t.getAttribute("data-page"), 10);
        writeUrl(true);
        render({ animate: true, scroll: true });
      });
    var r = $("[data-filter-reset]");
    if (r)
      r.addEventListener("click", function () {
        state = { sector: "all", q: "", page: 1 };
        if (search) search.value = "";
        writeUrl(true);
        render({ animate: true });
        if (btns[0]) btns[0].focus();
      });
    window.addEventListener("popstate", function () {
      readUrl();
      render({});
    });
    readUrl();
    render({});
  }

  /* ---------- carousel: "More in this sector" scrolls sideways, buttons step one card ---------- */
  function carousel() {
    $$("[data-carousel]").forEach(function (root) {
      var track = $("[data-track]", root);
      var scope = root.parentNode;
      var prev = $("[data-prev]", scope),
        next = $("[data-next]", scope),
        ctrl = prev && prev.parentNode;
      if (!track || !prev || !next) return;
      function step() {
        var c = $(".pcard", track);
        var gap = parseFloat(getComputedStyle(track).columnGap) || 20;
        return c ? c.getBoundingClientRect().width + gap : 320;
      }
      function update() {
        var max = track.scrollWidth - track.clientWidth;
        if (ctrl) ctrl.hidden = max <= 4;
        prev.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft >= max - 2;
        root.classList.toggle("has-more", max > 4 && track.scrollLeft < max - 2);
      }
      var go = function (dir) {
        track.scrollBy({ left: dir * step(), behavior: reduce ? "auto" : "smooth" });
      };
      prev.addEventListener("click", function () {
        go(-1);
      });
      next.addEventListener("click", function () {
        go(1);
      });
      var raf;
      track.addEventListener(
        "scroll",
        function () {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(update);
        },
        { passive: true },
      );
      window.addEventListener("resize", update);
      update();
      setTimeout(update, 400);
    });
  }

  /* ---------- certifications: animated USA map ---------- */
  function certs() {
    var root = $("[data-ctmap]");
    if (!root) return;
    var svg = $(".ctm-svg", root),
      map = $(".ctm-map", root),
      linksG = $(".ctm-links", svg);
    var cards = $$(".ctm-card", root),
      dots = $$(".ctm-dot", root),
      states = $$(".st", svg),
      held = $$(".st.is-held", svg);
    var NS = "http://www.w3.org/2000/svg";
    var wide = window.matchMedia("(min-width: 1000px)");
    var canAnimate = !reduce && window.gsap && window.ScrollTrigger;
    var played = false,
      links = {};
    var byKey = function (list, k) {
      return list.filter(function (x) {
        return x.getAttribute("data-key") === k;
      });
    };

    function layout() {
      var r = map.getBoundingClientRect();
      if (!r.width) return;
      var scale = r.width / 975;
      svg.style.setProperty("--sw", String(Math.max(0.8, 1 / scale) * 0.85));
      linksG.innerHTML = "";
      links = {};
      if (!wide.matches) return;
      dots.forEach(function (d) {
        var k = d.getAttribute("data-key"),
          c = byKey(cards, k)[0];
        if (!c) return;
        var dr = d.getBoundingClientRect(),
          cr = c.getBoundingClientRect();
        var dx = dr.left + dr.width / 2,
          dy = dr.top + dr.height / 2;
        var clamp = function (v, lo, hi) {
          return Math.min(Math.max(v, lo), hi);
        };
        var x1, y1, horizontal;
        if (dx > cr.right) {
          x1 = cr.right;
          y1 = clamp(dy, cr.top + 24, cr.bottom - 24);
          horizontal = true;
        } else if (dx < cr.left) {
          x1 = cr.left;
          y1 = clamp(dy, cr.top + 24, cr.bottom - 24);
          horizontal = true;
        } else {
          x1 = clamp(dx, cr.left + 28, cr.right - 28);
          y1 = dy > cr.bottom ? cr.bottom : cr.top;
          horizontal = false;
        }
        var X0 = (dx - r.left) / scale,
          Y0 = (dy - r.top) / scale,
          X1 = (x1 - r.left) / scale,
          Y1 = (y1 - r.top) / scale;
        var path = document.createElementNS(NS, "path");
        path.setAttribute("data-key", k);
        path.setAttribute(
          "d",
          horizontal
            ? "M" +
                X0 +
                " " +
                Y0 +
                " C" +
                (X0 + X1) / 2 +
                " " +
                Y0 +
                " " +
                (X0 + X1) / 2 +
                " " +
                Y1 +
                " " +
                X1 +
                " " +
                Y1
            : "M" +
                X0 +
                " " +
                Y0 +
                " C" +
                X0 +
                " " +
                (Y0 + Y1) / 2 +
                " " +
                X1 +
                " " +
                (Y0 + Y1) / 2 +
                " " +
                X1 +
                " " +
                Y1,
        );
        var cap = document.createElementNS(NS, "circle");
        cap.setAttribute("data-key", k);
        cap.setAttribute("cx", X1);
        cap.setAttribute("cy", Y1);
        cap.setAttribute("r", 4 * Math.max(0.8, 1 / scale) * 0.85);
        linksG.appendChild(path);
        linksG.appendChild(cap);
        links[k] = { path: path, cap: cap };
        if (canAnimate && !played) {
          var len = path.getTotalLength();
          path.style.strokeDasharray = len;
          path.style.strokeDashoffset = len;
          cap.style.opacity = 0;
        }
      });
    }

    function activate(k, on) {
      root.classList.toggle("has-active", on);
      [cards, dots, states, [].concat(links[k] ? [links[k].path, links[k].cap] : [])].forEach(function (list) {
        byKey(list, k).forEach(function (el) {
          el.classList.toggle("is-active", on);
        });
      });
    }
    cards.concat(dots, held).forEach(function (el) {
      var k = el.getAttribute("data-key");
      el.addEventListener("mouseenter", function () {
        activate(k, true);
      });
      el.addEventListener("mouseleave", function () {
        activate(k, false);
      });
      el.addEventListener("focusin", function () {
        activate(k, true);
      });
      el.addEventListener("focusout", function () {
        activate(k, false);
      });
    });
    var tap;
    dots.forEach(function (d) {
      d.addEventListener("click", function () {
        var k = d.getAttribute("data-key"),
          c = byKey(cards, k)[0];
        if (!c) return;
        activate(k, true);
        if (!wide.matches) c.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
        clearTimeout(tap);
        tap = setTimeout(function () {
          activate(k, false);
        }, 2600);
      });
    });

    function arm() {
      states.forEach(function (s) {
        var len = s.getTotalLength();
        s.style.strokeDasharray = len;
        s.style.strokeDashoffset = len;
        s.style.fillOpacity = 0;
      });
      gsap.set(cards, { opacity: 0, y: 22 });
      gsap.set(dots, { scale: 0 });
    }
    function play() {
      if (played) return;
      played = true;
      var tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      tl.to(states, { strokeDashoffset: 0, duration: 1.5, stagger: { each: 0.012, from: "start" } }, 0);
      tl.to(states, { fillOpacity: 1, duration: 0.7, stagger: 0.006 }, 0.5);
      tl.fromTo(held, { fill: "#ffffff" }, { fill: "#742c84", duration: 0.9, stagger: 0.18, clearProps: "fill" }, 1.1);
      tl.call(
        function () {
          root.classList.add("is-in");
        },
        null,
        1.2,
      );
      tl.to(dots, { scale: 1, duration: 0.7, ease: "back.out(2.4)", stagger: 0.14, clearProps: "transform" }, 1.2);
      Object.keys(links).forEach(function (k, i) {
        var L = links[k];
        tl.to(L.path, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" }, 1.7 + i * 0.14);
        tl.to(L.cap, { opacity: 1, duration: 0.3 }, 2.4 + i * 0.14);
      });
      tl.to(cards, { opacity: 1, y: 0, duration: 0.7, stagger: 0.14, clearProps: "transform,opacity" }, 1.6);
      tl.call(function () {
        states.forEach(function (s) {
          s.style.strokeDasharray = "";
          s.style.strokeDashoffset = "";
          s.style.fillOpacity = "";
        });
      });
    }

    layout();
    if (canAnimate) {
      arm();
      ScrollTrigger.create({ trigger: root, start: "top 72%", once: true, onEnter: play });
    } else {
      root.classList.add("is-in");
    }
    var rz;
    var relayout = function () {
      clearTimeout(rz);
      rz = setTimeout(function () {
        var wasPlayed = played;
        layout();
        if (wasPlayed)
          Object.keys(links).forEach(function (k) {
            links[k].path.style.strokeDasharray = "";
            links[k].path.style.strokeDashoffset = "";
            links[k].cap.style.opacity = 1;
          });
      }, 120);
    };
    if (window.ResizeObserver) new ResizeObserver(relayout).observe(map);
    else window.addEventListener("resize", relayout);
    if (wide.addEventListener) wide.addEventListener("change", relayout);
  }

  /* ---------- expertise: stage images follow the text item in view (layout pins at 900px and up via CSS) ---------- */
  function expertise() {
    var stage = $("[data-stage]");
    if (!stage || !("IntersectionObserver" in window)) return;
    var mq = window.matchMedia("(min-width: 900px)");
    var items = $$("[data-stage-item]", stage),
      figs = $$("[data-stage-img]", stage);
    if (!items.length || !figs.length) return;
    var io = null;
    function on(i) {
      figs.forEach(function (f, n) {
        f.classList.toggle("on", n === i);
      });
    }
    function start() {
      if (io) io.disconnect();
      if (!mq.matches || reduce) {
        on(0);
        return;
      }
      io = new IntersectionObserver(
        function (en) {
          en.forEach(function (e) {
            if (e.isIntersecting) on(items.indexOf(e.target));
          });
        },
        { rootMargin: "-45% 0px -45% 0px" },
      );
      items.forEach(function (it) {
        io.observe(it);
      });
    }
    start();
    if (mq.addEventListener) mq.addEventListener("change", start);
  }

  /* ---------- let's connect: mailto builder ---------- */
  function connect() {
    var f = $("[data-contact-form]");
    if (!f) return;
    var q = function (n) {
      return f.elements[n];
    };
    var submit = $("[data-submit]", f),
      consent = q("consent"),
      hint = $("#cf-consent-hint", f);
    var result = $("[data-result]", f),
      msg = $("[data-result-msg]", f),
      box = $("[data-copy-box]", f),
      again = $("[data-mailto-link]", f),
      copyBtn = $("[data-copy]", f);
    var tp = (new URLSearchParams(location.search).get("topic") || "").toLowerCase();
    if (tp) {
      var sel = q("topic");
      for (var oi = 0; oi < sel.options.length; oi++) {
        if (sel.options[oi].value.toLowerCase().indexOf(tp) === 0) sel.selectedIndex = oi;
      }
    }
    var addr = f.getAttribute("data-mailto"),
      isPlaceholder = f.hasAttribute("data-placeholder");
    function gate() {
      var ok = !!(consent && consent.checked);
      if (hint) hint.hidden = ok;
    }
    if (consent) consent.addEventListener("change", gate);
    gate();
    function err(id, text, field) {
      var el = $("#" + id, f);
      if (!el) return;
      el.hidden = !text;
      el.textContent = text || "";
      if (field) {
        if (text) field.setAttribute("aria-invalid", "true");
        else field.removeAttribute("aria-invalid");
      }
    }
    function validate() {
      var bad = null,
        name = q("name"),
        email = q("email"),
        m = q("message");
      var nOk = name.value.trim().length > 0;
      err("cf-name-err", nOk ? "" : "Enter your name.", name);
      if (!nOk) bad = bad || name;
      var eOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      err("cf-email-err", eOk ? "" : "Enter an email address like name@example.com.", email);
      if (!eOk) bad = bad || email;
      var mOk = m.value.trim().length > 0;
      err("cf-msg-err", mOk ? "" : "Write a short message.", m);
      if (!mOk) bad = bad || m;
      var cOk = !!consent.checked;
      err("cf-consent-err", cOk ? "" : "Tick the box to agree before continuing.", consent);
      if (!cOk) bad = bad || consent;
      return bad;
    }
    ["name", "email", "message"].forEach(function (n) {
      q(n).addEventListener("input", function () {
        if (q(n).getAttribute("aria-invalid") === "true") validate();
      });
    });
    function build() {
      var topic = q("topic").value,
        lines = ["Name: " + q("name").value.trim(), "Email: " + q("email").value.trim()];
      if (q("org").value.trim()) lines.push("Organisation: " + q("org").value.trim());
      if (q("phone").value.trim()) lines.push("Phone: " + q("phone").value.trim());
      lines.push("Topic: " + topic, "", q("message").value.trim().replace(/\r?\n/g, "\r\n"));
      var subject = "Website enquiry: " + topic,
        text = lines.join("\r\n");
      return {
        subject: subject,
        text: text,
        url: "mailto:" + addr + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text),
      };
    }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = validate();
      if (bad) {
        bad.focus();
        return;
      }
      var m = build();
      f.setAttribute("data-mailto-url", m.url);
      if (box) box.value = "To: " + addr + "\r\nSubject: " + m.subject + "\r\n\r\n" + m.text;
      if (again) again.setAttribute("href", m.url);
      if (msg)
        msg.textContent = isPlaceholder
          ? "Review build: the Synnov address is not set yet, so no email app was opened. Your message is below and the email link is ready."
          : "Your email app should open with the message filled in. If nothing opened, copy the message below and send it to " +
            addr +
            ", or call us.";
      if (result) {
        result.hidden = false;
        result.focus();
      }
      if (!isPlaceholder) window.location.href = m.url;
    });
    if (copyBtn)
      copyBtn.addEventListener("click", function () {
        var t = box ? box.value : "";
        var done = function () {
          copyBtn.textContent = "Copied";
          setTimeout(function () {
            copyBtn.textContent = "Copy message";
          }, 2200);
        };
        if (navigator.clipboard && navigator.clipboard.writeText)
          navigator.clipboard.writeText(t).then(done, function () {
            box.select();
            document.execCommand && document.execCommand("copy");
            done();
          });
        else if (box) {
          box.select();
          try {
            document.execCommand("copy");
          } catch (x) {}
          done();
        }
      });
  }

  /* ---------- steps: the line draws while scrolling (motion only) ---------- */
  function steps() {
    var lists = $$("[data-steps]");
    if (!lists.length || reduce || !window.gsap || !window.ScrollTrigger) return;
    var tries = 0;
    (function go() {
      if (!doc.classList.contains("js")) {
        if (tries++ < 40) setTimeout(go, 100);
        return;
      }
      lists.forEach(function (ol) {
        gsap.fromTo(
          ol,
          { "--draw": 0 },
          {
            "--draw": 1,
            ease: "none",
            scrollTrigger: { trigger: ol, start: "top 75%", end: "bottom 60%", scrub: 0.4 },
          },
        );
      });
    })();
  }

  /* ---------- news article: the photo reveals once it scrolls into view ---------- */
  function clipReveal() {
    var fig = $("[data-clip]");
    if (!fig) return;
    if (!("IntersectionObserver" in window)) {
      fig.classList.add("in");
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        if (entries[0].isIntersecting) {
          fig.classList.add("in");
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(fig);
    setTimeout(function () {
      fig.classList.add("in");
    }, 4000); /* safety net */
  }

  var modules = { projects: projects, expertise: expertise, "lets-connect": connect, certifications: certs };
  var run = function (fn, name) {
    try {
      fn();
    } catch (e) {
      if (window.console) console.error("pages.js " + name + ": " + e.message);
    }
  };
  function boot() {
    var key = body.getAttribute("data-page");
    if (key && modules[key]) run(modules[key], key);
    run(steps, "steps");
    run(carousel, "carousel");
    run(clipReveal, "clipReveal");
  }
  /* main.js boots GSAP after fonts are ready, so wait for load before touching ScrollTrigger */
  if (document.readyState === "complete") boot();
  else window.addEventListener("load", boot);
})();
