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

  /* ---------- projects: sector filter with URL sync ---------- */
  function projects() {
    var bar = $("[data-filter-bar]"),
      grid = $("[data-grid]");
    if (!bar || !grid) return;
    var cards = $$(".pcard", grid),
      btns = $$("[data-filter]", bar),
      count = $("[data-count]"),
      empty = $("[data-empty]");
    var keys = btns.map(function (b) {
      return b.getAttribute("data-filter");
    });
    var label = function (k) {
      var b = btns.filter(function (x) {
        return x.getAttribute("data-filter") === k;
      })[0];
      return b ? b.textContent : k;
    };
    bar.hidden = false;
    function set(key, push, quiet) {
      if (keys.indexOf(key) < 0) key = "all";
      var shown = 0;
      cards.forEach(function (c) {
        var on = key === "all" || c.getAttribute("data-sector") === key;
        c.hidden = !on;
        if (on) {
          shown++;
          c.style.opacity = "1";
          c.style.transform = "";
        }
      });
      btns.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-filter") === key ? "true" : "false");
      });
      if (count)
        count.textContent =
          key === "all"
            ? "Showing all " + shown + " projects"
            : "Showing " + shown + " " + label(key) + " project" + (shown === 1 ? "" : "s");
      if (empty) empty.hidden = shown !== 0;
      if (!quiet && window.gsap && !reduce) {
        var vis = cards.filter(function (c) {
          return !c.hidden;
        });
        gsap.fromTo(
          vis,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.03,
            ease: "power3.out",
            overwrite: true,
            clearProps: "transform",
          },
        );
      }
      try {
        var u = new URL(location.href);
        if (key === "all") u.searchParams.delete("sector");
        else u.searchParams.set("sector", key);
        history[push ? "pushState" : "replaceState"]({ sector: key }, "", u.pathname + u.search + u.hash);
      } catch (e) {}
      if (window.ScrollTrigger)
        setTimeout(function () {
          ScrollTrigger.refresh();
        }, 80);
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        set(b.getAttribute("data-filter"), true);
      });
    });
    var r = $("[data-filter-reset]");
    if (r)
      r.addEventListener("click", function () {
        set("all", true);
        var f = btns[0];
        if (f) f.focus();
      });
    window.addEventListener("popstate", function () {
      var k = "all";
      try {
        k = new URL(location.href).searchParams.get("sector") || "all";
      } catch (e) {}
      set(k, false);
    });
    var start = "all";
    try {
      start = new URL(location.href).searchParams.get("sector") || "all";
    } catch (e) {}
    set(start, false, true);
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

  var modules = { projects: projects, expertise: expertise, "lets-connect": connect };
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
    run(clipReveal, "clipReveal");
  }
  /* main.js boots GSAP after fonts are ready, so wait for load before touching ScrollTrigger */
  if (document.readyState === "complete") boot();
  else window.addEventListener("load", boot);
})();
