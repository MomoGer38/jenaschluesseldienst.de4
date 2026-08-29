(function () {
  "use strict";

  // Sticky header background on scroll
  var header = document.querySelector(".site-header");
  var onScroll = function () {
    if (!header) return;
    if (window.scrollY > 12) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  };
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Floating call/WhatsApp buttons appear only after scrolling past the hero
  var fabGroup = document.querySelector(".fab-group");
  if (fabGroup) {
    var onFabScroll = function () {
      fabGroup.classList.toggle("is-visible", window.scrollY > 480);
    };
    document.addEventListener("scroll", onFabScroll, { passive: true });
    onFabScroll();
  }

  // Mobile nav toggle
  var toggle = document.querySelector(".nav-toggle");
  var root = document.documentElement;
  if (toggle) {
    toggle.addEventListener("click", function () {
      var isOpen = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      root.style.overflow = isOpen ? "hidden" : "";
    });

    document.querySelectorAll(".mobile-nav a").forEach(function (link) {
      link.addEventListener("click", function () {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        root.style.overflow = "";
      });
    });
  }

  // Scroll reveal. Uses IntersectionObserver where available, but is backed
  // by a direct geometry check on scroll/resize/load so a fast fling, a
  // browser that fires observer callbacks late, or any other edge case can
  // never leave a section permanently invisible.
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  revealEls.forEach(function (el, i) {
    el.style.setProperty("--i", i % 6);
  });

  function revealIfNear(el) {
    if (el.classList.contains("is-visible")) return;
    var rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 1.05 && rect.bottom > -200) {
      el.classList.add("is-visible");
    }
  }

  var tickingReveal = false;
  function checkAllReveals() {
    revealEls.forEach(revealIfNear);
    tickingReveal = false;
  }
  function onRevealScroll() {
    if (tickingReveal) return;
    tickingReveal = true;
    window.requestAnimationFrame(checkAllReveals);
  }

  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0, rootMargin: "0px 0px -5% 0px" }
      );
      revealEls.forEach(function (el) {
        io.observe(el);
      });
    }
    // Safety net regardless of IntersectionObserver support.
    checkAllReveals();
    document.addEventListener("scroll", onRevealScroll, { passive: true });
    window.addEventListener("resize", onRevealScroll);
    window.addEventListener("load", checkAllReveals);
  }

  // Rezensionen — swipe carousel dots (mobile only; track is a grid on desktop)
  var revTrack = document.getElementById("reviewsTrack");
  var revDots = document.getElementById("reviewsDots");
  if (revTrack && revDots) {
    var revCards = Array.prototype.slice.call(revTrack.querySelectorAll(".review-card"));
    var dotBtns = Array.prototype.slice.call(revDots.querySelectorAll("button"));

    var activeCard = function () {
      var trackRect = revTrack.getBoundingClientRect();
      var center = trackRect.left + trackRect.width / 2;
      var best = 0;
      var bestDist = Infinity;
      revCards.forEach(function (card, i) {
        var r = card.getBoundingClientRect();
        var dist = Math.abs(r.left + r.width / 2 - center);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      return best;
    };

    var syncDots = function () {
      var i = activeCard();
      dotBtns.forEach(function (b, bi) {
        b.classList.toggle("is-active", bi === i);
      });
    };

    var syncTimer = null;
    revTrack.addEventListener("scroll", function () {
      if (syncTimer) return;
      syncTimer = setTimeout(function () {
        syncDots();
        syncTimer = null;
      }, 80);
    }, { passive: true });

    dotBtns.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        var card = revCards[i];
        if (!card) return;
        if (card.scrollIntoView) {
          card.scrollIntoView({ block: "nearest", inline: "center" });
        } else {
          revTrack.scrollLeft = card.offsetLeft - (revTrack.clientWidth - card.offsetWidth) / 2;
        }
        syncDots();
      });
    });

    syncDots();
  }

  // Current year in footer
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();
