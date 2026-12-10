/**
 * ============================================================================
 * ANIMATION ENGINE (PERFORMANCE-FIRST & REDUCED-MOTION COMPLIANT)
 * ============================================================================
 */
(function () {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  function initPreloader() {
    const preloader = document.getElementById("preloader");
    if (!preloader) return;
    const hide = () => preloader.classList.add("hidden");
    if (document.readyState === "complete") {
      setTimeout(hide, 280);
    } else {
      window.addEventListener("load", () => setTimeout(hide, 320), { once: true });
      setTimeout(hide, 1600);
    }
  }

  function initParticles() {
    const canvas = document.getElementById("hero-particles");
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    const mouse = { x: null, y: null };

    function resize() {
      const parent = canvas.parentElement;
      width = canvas.width = parent ? parent.clientWidth : window.innerWidth;
      height = canvas.height = parent ? parent.clientHeight : window.innerHeight;
      const count = width < 768 ? 28 : 56;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.9 + 0.9
      }));
    }

    function step() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        if (!isTouchDevice && mouse.x !== null) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 1) {
            p.x -= (dx / dist) * 0.35;
            p.y -= (dy / dist) * 0.35;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(96, 165, 250, 0.72)";
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const d = Math.hypot(dx, dy);
          if (d < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(6, 182, 212, ${(1 - d / 135) * 0.22})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(step);
    }

    resize();
    window.addEventListener("resize", resize);

    if (!isTouchDevice) {
      canvas.parentElement?.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
      });
      canvas.parentElement?.addEventListener("mouseleave", () => {
        mouse.x = null;
        mouse.y = null;
      });
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        step();
      }
    });

    step();
  }

  function initRoleTypewriter() {
    const el = document.getElementById("dynamic-role-text");
    const roles = window.PORTFOLIO_DATA?.profile?.rotatingRoles || [];
    if (!el || !roles.length) return;

    if (prefersReducedMotion) {
      el.textContent = roles[0];
      return;
    }

    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = false;

    function tick() {
      const current = roles[roleIndex];
      if (!deleting) {
        if (charIndex < current.length) {
          charIndex++;
          el.textContent = current.slice(0, charIndex);
          setTimeout(tick, 34);
        } else {
          deleting = true;
          setTimeout(tick, 2200);
        }
      } else {
        if (charIndex > 0) {
          charIndex--;
          el.textContent = current.slice(0, charIndex);
          setTimeout(tick, 18);
        } else {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(tick, 260);
        }
      }
    }

    setTimeout(() => {
      deleting = true;
      tick();
    }, 2400);
  }

  function initScrollEffects() {
    const navbar = document.getElementById("navbar");
    const progressBar = document.getElementById("scroll-progress-bar");
    const backToTop = document.getElementById("back-to-top");
    const spineFill = document.getElementById("timeline-spine-fill");
    const timelineWrap = document.querySelector(".timeline-wrapper");
    const navLinks = Array.from(document.querySelectorAll(".nav-links .nav-link[href^='#']"));

    function onScroll() {
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;

      if (progressBar) progressBar.style.width = `${pct}%`;
      if (navbar) navbar.classList.toggle("scrolled", y > 24);
      if (backToTop) backToTop.classList.toggle("visible", y > 420);

      if (spineFill && timelineWrap) {
        const rect = timelineWrap.getBoundingClientRect();
        const visibleRatio = Math.min(1, Math.max(0, (window.innerHeight * 0.72 - rect.top) / Math.max(1, rect.height)));
        spineFill.style.height = `${Math.round(visibleRatio * 100)}%`;
      }

      // Active Nav Highlight
      let currentId = "";
      document.querySelectorAll("main section[id]").forEach((sec) => {
        const top = sec.offsetTop - 130;
        if (y >= top) currentId = sec.id;
      });
      navLinks.forEach((link) => {
        const href = link.getAttribute("href");
        link.classList.toggle("active", href === `#${currentId}`);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    backToTop?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  function initRevealObserver() {
    const revealEls = document.querySelectorAll(".reveal");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("in-view"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -20px 0px" }
    );

    const revealPassedElements = () => {
      revealEls.forEach((el) => {
        if (el.classList.contains("in-view")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.96) {
          el.classList.add("in-view");
          observer.unobserve(el);
        }
      });
    };

    revealEls.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", revealPassedElements, { passive: true });
    window.addEventListener("hashchange", () => setTimeout(revealPassedElements, 120));
    revealPassedElements();
  }

  function animateCounters() {
    const counters = document.querySelectorAll("[data-counter]");
    counters.forEach((el) => {
      const target = parseFloat(el.dataset.counter || "0");
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const suffix = el.dataset.suffix || "";

      if (prefersReducedMotion) {
        el.textContent = `${target.toFixed(decimals)}${suffix}`;
        return;
      }

      const duration = 1100;
      const start = performance.now();
      function frame(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = target * eased;
        el.textContent = `${val.toFixed(decimals)}${suffix}`;
        if (t < 1) requestAnimationFrame(frame);
        else el.textContent = `${target.toFixed(decimals)}${suffix}`;
      }
      requestAnimationFrame(frame);
    });
  }

  function initDesktopEffects() {
    if (prefersReducedMotion || isTouchDevice) return;

    const cursorGlow = document.getElementById("cursor-glow");
    if (cursorGlow) {
      window.addEventListener(
        "mousemove",
        (e) => {
          cursorGlow.style.opacity = "1";
          cursorGlow.style.left = `${e.clientX}px`;
          cursorGlow.style.top = `${e.clientY}px`;
        },
        { passive: true }
      );
      document.addEventListener("mouseleave", () => {
        cursorGlow.style.opacity = "0";
      });
    }

    document.querySelectorAll(".tilt-card").forEach((card) => {
      const maxTilt = parseFloat(card.dataset.tiltMax || "7");
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * maxTilt).toFixed(2)}deg) rotateY(${(x * maxTilt).toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  window.PortfolioAnimations = {
    initPreloader,
    initParticles,
    initRoleTypewriter,
    initScrollEffects,
    initRevealObserver,
    animateCounters,
    initDesktopEffects
  };
})();
