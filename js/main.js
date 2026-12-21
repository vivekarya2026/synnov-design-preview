/* Synnov Group landing v3: navbar, hero video, sector panels, motion. No analytics, no cookies, no third party scripts. */
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var coarse = window.matchMedia && window.matchMedia("(hover: none)").matches;
  if (reduce) doc.classList.add("reduced");
  var $ = function (s, c) {
    return (c || document).querySelector(s);
  };
  var $$ = function (s, c) {
    return Array.prototype.slice.call((c || document).querySelectorAll(s));
  };

  /* ---------- navbar: whole bar expands on hover or focus ---------- */
  var nav = $(".nav");
  if (nav) {
    var items = $$(".nav-link", nav),
      panels = $$(".np", nav),
      closeT,
      current = null;
    panels.forEach(function (p) {
      p.inert = true;
    });
    function show(key) {
      if (window.innerWidth <= 1100) return;
      if (!key) {
        clearTimeout(closeT);
        current = null;
        nav.classList.remove("open");
        items.forEach(function (b) {
          b.setAttribute("aria-expanded", "false");
        });
        panels.forEach(function (p) {
          p.classList.remove("on");
          p.setAttribute("aria-hidden", "true");
          p.inert = true;
        });
        return;
      }
      clearTimeout(closeT);
      current = key;
      items.forEach(function (b) {
        b.setAttribute("aria-expanded", b.getAttribute("data-panel") === key ? "true" : "false");
      });
      panels.forEach(function (p) {
        var on = p.getAttribute("data-panel") === key;
        p.classList.toggle("on", on);
        p.setAttribute("aria-hidden", on ? "false" : "true");
        p.inert = !on;
        if (on && window.gsap && !reduce)
          gsap.fromTo(
            $$(".np-links a", p),
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: "power3.out", overwrite: true },
          );
      });
      nav.classList.add("open");
    }
    function hide() {
      closeT = setTimeout(function () {
        current = null;
        nav.classList.remove("open");
        items.forEach(function (b) {
          b.setAttribute("aria-expanded", "false");
        });
      }, 140);
    }
    items.forEach(function (b) {
      var key = b.getAttribute("data-panel");
      b.addEventListener("mouseenter", function () {
        if (!coarse) show(key);
      });
      b.addEventListener("focus", function () {
        show(key);
      });
      b.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") {
          var a = $('.np[data-panel="' + key + '"] a', nav);
          if (a) {
            e.preventDefault();
            show(key);
            a.focus();
          }
        }
      });
      if (b.tagName === "A" && coarse)
        b.addEventListener("click", function (e) {
          if (current !== key) {
            e.preventDefault();
            show(key);
          }
        });
    });
    var shell = $(".nav-shell", nav);
    shell.addEventListener("mouseleave", hide);
    shell.addEventListener("mouseenter", function () {
      clearTimeout(closeT);
    });
    shell.addEventListener("focusin", function () {
      clearTimeout(closeT);
    });
    shell.addEventListener("focusout", function (e) {
      if (!shell.contains(e.relatedTarget)) hide();
    });
    $(".nav-scrim", nav).addEventListener("click", function () {
      nav.classList.remove("open");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        panels.forEach(function (p) {
          p.classList.remove("on");
          p.setAttribute("aria-hidden", "true");
        });
        items.forEach(function (b) {
          b.setAttribute("aria-expanded", "false");
        });
        var t = items[0];
        if (document.activeElement && shell.contains(document.activeElement)) document.activeElement.blur();
      }
    });
    var lastY = 0;
    window.addEventListener(
      "scroll",
      function () {
        var y = window.scrollY || 0;
        if (!nav.classList.contains("open")) nav.classList.toggle("hidden", y > lastY && y > 360);
        lastY = y;
        var t = $(".totop");
        if (t) t.classList.toggle("show", y > 900);
      },
      { passive: true },
    );
  }
  var mm = $(".mm"),
    mb = $(".menu-btn"),
    mc = $(".mm-close");
  function setMenu(open) {
    if (!mm) return;
    mm.classList.toggle("open", open);
    mb.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
    ["main", ".nav", "footer"].forEach(function (s) {
      $$(s).forEach(function (el) {
        if (open) el.setAttribute("inert", "");
        else el.removeAttribute("inert");
      });
    });
    if (open) mc.focus();
    else mb.focus();
  }
  if (mb)
    mb.addEventListener("click", function () {
      setMenu(true);
    });
  if (mc)
    mc.addEventListener("click", function () {
      setMenu(false);
    });
  if (mm) {
    mm.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
      if (e.key !== "Tab") return;
      var f = $$("a,button,summary", mm).filter(function (x) {
        return x.offsetParent !== null;
      });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault();
        f[0].focus();
      }
    });
    $$("a", mm).forEach(function (a) {
      a.addEventListener("click", function () {
        setMenu(false);
      });
    });
  }

  /* ---------- hero video with photo fallback ---------- */
  var hero = $(".hero"),
    vid = $("#heroVideo"),
    vt = $(".vid-toggle");
  if (hero && vid) {
    function failed() {
      hero.classList.add("video-failed");
      hero.classList.remove("has-video");
    }
    if (reduce || saveData) {
      vid.pause();
      hero.classList.add("video-off");
    } else {
      var src = vid.querySelector("source:last-child");
      if (src) src.addEventListener("error", failed);
      vid.addEventListener("error", failed);
      var p = vid.play();
      if (p && p.then)
        p.then(function () {
          hero.classList.add("has-video");
        }).catch(failed);
      setTimeout(function () {
        if (vid.readyState === 0) failed();
      }, 6000);
      if (vt)
        vt.addEventListener("click", function () {
          var paused = vid.paused;
          if (paused) vid.play();
          else vid.pause();
          vt.setAttribute("aria-pressed", paused ? "false" : "true");
          vt.querySelector("span").textContent = paused ? "Pause video" : "Play video";
          vt.setAttribute("aria-label", paused ? "Pause background video" : "Play background video");
        });
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) vid.pause();
        else if (vt && vt.getAttribute("aria-pressed") !== "true") vid.play().catch(function () {});
      });
    }
  }

  /* ---------- agencies marquee control ---------- */

  /* ---------- sector panels ---------- */
  var acc = $(".acc");
  if (acc) {
    var its = $$("a", acc);
    var act = function (it) {
      its.forEach(function (x) {
        x.classList.toggle("on", x === it);
      });
    };
    its.forEach(function (it) {
      it.addEventListener("mouseenter", function () {
        if (!coarse && window.innerWidth > 820) act(it);
      });
      it.addEventListener("focus", function () {
        act(it);
      });
      it.addEventListener("click", function (e) {
        if (!it.classList.contains("on") && (coarse || window.innerWidth <= 820)) {
          e.preventDefault();
          act(it);
        }
      });
    });
  }

  /* ---------- directions open the map app that fits the device ---------- */
  var dir = $("#dirBtn");
  if (dir) {
    var ua = navigator.userAgent || "",
      plat = navigator.platform || "";
    var apple = /iPhone|iPad|iPod/.test(ua) || /Mac/.test(plat) || /Macintosh/.test(ua);
    dir.href = apple ? dir.getAttribute("data-apple") : dir.getAttribute("data-google");
    dir.setAttribute(
      "aria-label",
      "Get directions in " + (apple ? "Apple Maps" : "Google Maps") + " (opens in a new tab)",
    );
  }
  /* ---------- modern vector map (OpenFreeMap tiles, MapLibre), starts when scrolled near ---------- */
  var mc = $("#map");
  if (mc) {
    var started = false,
      LNG = -87.84552,
      LAT = 41.98322;
    var startMap = function () {
      if (started) return;
      started = true;
      var card = mc.parentNode,
        ph = $(".map-ph", card);
      try {
        if (!window.maplibregl) throw new Error("no maplibre");
        var map = new maplibregl.Map({
          container: mc,
          style: "https://tiles.openfreemap.org/styles/positron",
          center: [LNG, LAT],
          zoom: reduce ? 15.8 : 12.5,
          pitch: reduce ? 45 : 0,
          bearing: reduce ? -12 : 0,
          attributionControl: false,
          cooperativeGestures: true,
          maxPitch: 70,
        });
        map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
        /* brand the base style: soft lilac land, blue water, green parks, orange highways, lilac 3D buildings */
        map.on("style.load", function () {
          var set = function (id, prop, val) {
            if (map.getLayer(id)) {
              try {
                map.setPaintProperty(id, prop, val);
              } catch (e) {}
            }
          };
          set("background", "background-color", "#f3edf6");
          set("park", "fill-color", "#d5ecb9");
          set("landcover_wood", "fill-color", "#c9e5ab");
          set("landuse_residential", "fill-color", "#efe7f3");
          set("water", "fill-color", "#b4d1f1");
          set("waterway", "line-color", "#b4d1f1");
          set("highway_minor", "line-color", "#ffffff");
          set("highway_major_casing", "line-color", "#e3d6ec");
          set("highway_major_inner", "line-color", "#ffffff");
          set("highway_major_subtle", "line-color", "#ffffff");
          set("highway_motorway_casing", "line-color", "#e2a53a");
          set("highway_motorway_inner", "line-color", "#f8d48c");
          set("highway_motorway_subtle", "line-color", "#f8d48c");
          ["highway_motorway_bridge_casing"].forEach(function (id) {
            set(id, "line-color", "#e2a53a");
          });
          set("highway_motorway_bridge_inner", "line-color", "#f8d48c");
          ["railway", "railway_transit", "railway_service"].forEach(function (id) {
            set(id, "line-color", "#b895c4");
          });
          map.getStyle().layers.forEach(function (l) {
            if (l.type === "symbol") {
              try {
                map.setPaintProperty(l.id, "text-color", "#4a3358");
                map.setPaintProperty(l.id, "text-halo-color", "#f7f1fa");
                map.setPaintProperty(l.id, "text-halo-width", 1.4);
              } catch (e) {}
            }
          });
          if (map.getLayer("building"))
            map.setPaintProperty("building", "fill-opacity", ["interpolate", ["linear"], ["zoom"], 13.5, 0.9, 14.5, 0]);
          var firstSymbol = (
            map.getStyle().layers.filter(function (l) {
              return l.type === "symbol";
            })[0] || {}
          ).id;
          if (!map.getLayer("synnov-3d"))
            map.addLayer(
              {
                id: "synnov-3d",
                type: "fill-extrusion",
                source: "openmaptiles",
                "source-layer": "building",
                minzoom: 14,
                paint: {
                  "fill-extrusion-color": [
                    "interpolate",
                    ["linear"],
                    ["coalesce", ["get", "render_height"], 6],
                    0,
                    "#e6d8ee",
                    60,
                    "#cdb2dc",
                    160,
                    "#a36bab",
                  ],
                  "fill-extrusion-height": ["coalesce", ["get", "render_height"], 6],
                  "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
                  "fill-extrusion-opacity": 0.92,
                },
              },
              firstSymbol,
            );
        });
        var wrap = document.createElement("div");
        wrap.className = "pin-wrap";
        var pin = document.createElement("div");
        pin.className = "pin";
        wrap.appendChild(pin);
        new maplibregl.Marker({ element: wrap, anchor: "bottom" }).setLngLat([LNG, LAT]).addTo(map);
        map.on("load", function () {
          var at = card.querySelector(".maplibregl-ctrl-attrib");
          if (at) {
            at.classList.remove("maplibregl-compact-show");
            at.removeAttribute("open");
          }
          if (ph) ph.style.display = "none";
          if (!reduce)
            map.flyTo({ center: [LNG, LAT], zoom: 16, pitch: 52, bearing: -17, duration: 3200, essential: false });
        });
        map.on("error", function (e) {
          if (e && e.error && /Failed to fetch|NetworkError|style/i.test(String(e.error.message || e.error))) {
            if (ph) {
              ph.style.display = "grid";
              ph.textContent = "The map could not load. Use Get directions instead.";
            }
          }
        });
      } catch (err) {
        if (ph) {
          ph.style.display = "grid";
          ph.textContent = "The map could not load. Use Get directions instead.";
        }
      }
    };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (en) {
          if (en[0].isIntersecting) {
            startMap();
            io.disconnect();
          }
        },
        { rootMargin: "300px" },
      );
      io.observe(mc);
    } else startMap();
  }
  var ib = $(".info-btn");
  if (ib) {
    ib.addEventListener("click", function () {
      var o = ib.parentNode.classList.toggle("open");
      ib.setAttribute("aria-expanded", o ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (!ib.parentNode.contains(e.target)) {
        ib.parentNode.classList.remove("open");
        ib.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") ib.parentNode.classList.remove("open");
    });
  }

  /* ---------- back to top ---------- */
  var tt = $(".totop");
  var lenisRef = null;
  if (tt)
    tt.addEventListener("click", function () {
      if (lenisRef) lenisRef.scrollTo(0);
      else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });

  /* ---------- motion ---------- */
  function boot() {
    if (reduce || !window.gsap || !window.ScrollTrigger) {
      doc.classList.add("reduced");
      return;
    }
    doc.classList.add("js");
    gsap.registerPlugin(ScrollTrigger, window.SplitText);
    if (window.Lenis) {
      var lenis = new Lenis({ lerp: 0.1 });
      lenisRef = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (t) {
        lenis.raf(t * 1000);
      });
      gsap.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach(function (a) {
        a.addEventListener("click", function (e) {
          var t = $(a.getAttribute("href"));
          if (t) {
            e.preventDefault();
            lenis.scrollTo(t, { offset: -90 });
          }
        });
      });
    }
    /* hero */
    var lines = $$(".hero h1 .line");
    if (lines.length) {
      gsap.set(lines, { yPercent: 112 });
      gsap
        .timeline({ defaults: { ease: "power4.out" }, delay: 0.2 })
        .from(".hero .eyebrow", { opacity: 0, y: 14, duration: 0.7 })
        .to(lines, { yPercent: 0, duration: 1.25, stagger: 0.13 }, "<.1")
        .from(".hero p.sub,.hero .btn", { opacity: 0, y: 26, duration: 0.9, stagger: 0.12 }, "-=.75")
        .from(".hero-chip", { opacity: 0, x: 50, duration: 1 }, "-=.9");
      gsap.to(".hero-media", {
        yPercent: 9,
        scale: 1.08,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      });
    }
    /* headings with word masks */
    $$("[data-split]").forEach(function (h) {
      if (!window.SplitText) return;
      var s = SplitText.create(h, { type: "words", mask: "words" });
      gsap.from(s.words, {
        yPercent: 115,
        duration: 1,
        stagger: 0.05,
        ease: "power4.out",
        scrollTrigger: { trigger: h, start: "top 85%", once: true },
      });
    });
    ScrollTrigger.batch("[data-reveal]", {
      start: "top 88%",
      once: true,
      onEnter: function (els) {
        gsap.to(els, { opacity: 1, y: 0, duration: 0.95, stagger: 0.1, ease: "power3.out" });
      },
    });
    /* mission: pinned stage, photos converge then words light up */
    var mis = $(".mission");
    if (mis) {
      var sc = $$(".mission .sc"),
        big = $(".mission p.big");
      sc.forEach(function (el, i) {
        var left = el.offsetLeft + el.offsetWidth / 2 < window.innerWidth / 2;
        gsap.fromTo(
          el,
          {
            x: (left ? -1 : 1) * (window.innerWidth * 0.28),
            y: (i % 2 ? -1 : 1) * 180,
            rotate: (i % 2 ? 1 : -1) * 26,
            scale: 0.55,
            opacity: 0,
          },
          {
            x: 0,
            y: 0,
            rotate: (i % 2 ? 1 : -1) * 5,
            scale: 1,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: { trigger: mis, start: "top 85%", end: "top -20%", scrub: 0.5 },
          },
        );
        gsap.to(el, {
          yPercent: (i % 2 ? 1 : -1) * 10,
          ease: "none",
          scrollTrigger: { trigger: mis, start: "top top", end: "bottom bottom", scrub: 0.8 },
        });
      });
      if (big && window.SplitText) {
        var ms = SplitText.create(big, { type: "words" });
        gsap.fromTo(
          ms.words,
          { opacity: 0.14 },
          {
            opacity: 1,
            stagger: 0.06,
            ease: "none",
            scrollTrigger: { trigger: mis, start: "top -5%", end: "bottom 135%", scrub: 0.4 },
          },
        );
      }
      gsap.from(".mission-in .eyebrow,.mission-in .btn", {
        y: 30,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: { trigger: mis, start: "top 40%", once: true },
      });
    }
    /* phases */
    $$(".phase .num").forEach(function (n) {
      var end = parseInt(n.textContent, 10),
        o = { v: 0 };
      gsap.to(o, {
        v: end,
        duration: 1,
        ease: "power2.out",
        snap: { v: 1 },
        scrollTrigger: { trigger: n, start: "top 85%", once: true },
        onUpdate: function () {
          n.textContent = ("0" + o.v).slice(-2);
        },
      });
    });
    $$(".ph-img img").forEach(function (im) {
      gsap.fromTo(
        im,
        { yPercent: -7 },
        {
          yPercent: 7,
          ease: "none",
          scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });
    /* arc gallery */
    var track = $(".arc-track");
    if (track) {
      var cards = $$(".arc-card", track);
      gsap.from(cards, {
        y: 120,
        opacity: 0,
        duration: 1.1,
        stagger: 0.09,
        ease: "power3.out",
        scrollTrigger: { trigger: track, start: "top 85%", once: true },
      });
      var dist = function () {
        return Math.max(0, track.scrollWidth - window.innerWidth + 40);
      };
      gsap.fromTo(
        track,
        {
          x: function () {
            return dist() * 0.5;
          },
        },
        {
          x: function () {
            return -dist() * 0.5;
          },
          ease: "none",
          scrollTrigger: {
            trigger: ".arc",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        },
      );
    }
    /* join the team */
    if ($(".join-photo:not(.fcar-wrap) img"))
      gsap.fromTo(
        ".join-photo:not(.fcar-wrap) img",
        { scale: 1.14 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: ".join-photo", start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    if ($(".join-card"))
      gsap.from(".join-card", {
        y: 90,
        opacity: 0,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".join-card", start: "top 92%", once: true },
      });
    /* map and closing */
    if ($(".where-grid"))
      gsap.from(".where-grid > *", {
        y: 70,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: { trigger: ".where-grid", start: "top 88%", once: true },
      });
    if ($(".closing")) {
      gsap.from(".closing-text > *", {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: { trigger: ".closing", start: "top 75%", once: true },
      });
      gsap.fromTo(
        ".closing-ph",
        { clipPath: "inset(0 0 100% 0)" },
        {
          clipPath: "inset(0 0 0% 0)",
          duration: 1.3,
          ease: "power3.inOut",
          scrollTrigger: { trigger: ".closing", start: "top 75%", once: true },
        },
      );
      gsap.fromTo(
        ".closing-ph img",
        { yPercent: -8, scale: 1.12 },
        {
          yPercent: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: ".closing", start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    }
    if ($(".foot-photo img"))
      gsap.fromTo(
        ".foot-photo img",
        { yPercent: -7, scale: 1.1 },
        {
          yPercent: 7,
          scale: 1.1,
          ease: "none",
          scrollTrigger: { trigger: ".foot-stage", start: "top bottom", end: "bottom bottom", scrub: true },
        },
      );
    if ($(".badges"))
      gsap.from(".badge", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.06,
        ease: "power3.out",
        scrollTrigger: { trigger: ".badges", start: "top 92%", once: true },
      });
    /* page header motion on inner pages */
    var ph = $(".page-top h1, .ph h1");
    if (ph && window.SplitText) {
      var ps = SplitText.create(ph, { type: "words", mask: "words" });
      gsap.from(ps.words, { yPercent: 115, duration: 1, stagger: 0.06, ease: "power4.out", delay: 0.1 });
    }
    /* shared header ".ph": A card rises, B rule draws, C panel clip reveals. Reduced motion never reaches here, so it shows the end state. */
    if ($(".ph")) {
      var pv = (document.body.className.match(/ph-([ABC])/) || [])[1];
      if (pv === "A") {
        gsap.from(".ph-card", { y: 60, opacity: 0, duration: 1.1, ease: "power3.out", delay: 0.15 });
        gsap.fromTo(".ph-pic img", { scale: 1.12 }, { scale: 1, duration: 1.6, ease: "power3.out" });
      }
      if (pv === "B") gsap.from(".ph-rule", { scaleX: 0, duration: 1.1, ease: "power3.inOut", delay: 0.2 });
      if (pv === "C") {
        gsap.from(".ph-frame", {
          clipPath: "inset(0 0 100% 0 round 36px)",
          duration: 1.2,
          ease: "power3.inOut",
          clearProps: "clipPath",
        });
        gsap.from(".ph-rule", { scaleX: 0, duration: 0.9, ease: "power3.out", delay: 0.7 });
      }
    }
    /* magnetic buttons */
    if (!coarse)
      $$(".btn").forEach(function (b) {
        b.addEventListener("pointermove", function (e) {
          var r = b.getBoundingClientRect();
          b.style.setProperty("--ox", e.clientX - r.left + "px");
          b.style.setProperty("--oy", e.clientY - r.top + "px");
          gsap.to(b, {
            x: (e.clientX - r.left - r.width / 2) * 0.12,
            y: (e.clientY - r.top - r.height / 2) * 0.22,
            duration: 0.4,
            ease: "power3.out",
          });
        });
        b.addEventListener("pointerleave", function () {
          gsap.to(b, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1,.5)" });
        });
      });
    window.addEventListener("load", function () {
      ScrollTrigger.refresh();
    });
  }
  var go = function () {
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(boot);
  };
  if (document.readyState === "complete") go();
  else window.addEventListener("DOMContentLoaded", go);
})();
