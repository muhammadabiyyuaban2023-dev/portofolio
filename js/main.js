(function () {
  "use strict";

  const body = document.body;
  const html = document.documentElement;
  const intro = document.getElementById("intro");
  const skipIntro = document.getElementById("skipIntro");
  const typedEl = document.getElementById("typed");

  function closeIntro() {
    if (body.classList.contains("intro-done")) return;
    body.classList.add("intro-done");
    body.classList.remove("locked");
    if (intro) {
      intro.classList.add("done");
      intro.setAttribute("aria-hidden", "true");
      setTimeout(function () { if (intro.parentNode) intro.remove(); }, 900);
    }
    startTyping();
  }

  setTimeout(closeIntro, 3600);
  if (skipIntro) skipIntro.addEventListener("click", closeIntro);
  if (intro) intro.addEventListener("click", closeIntro);
  document.addEventListener("keydown", function (e) {
    if (!body.classList.contains("intro-done") && (e.key === "Enter" || e.key === " " || e.key === "Escape")) {
      closeIntro();
    }
  });

  let typingStarted = false;
  function startTyping() {
    if (typingStarted || !typedEl) return;
    typingStarted = true;
    const roles = ["website full-stack", "aplikasi mobile", "UI yang rapi", "eksperimen keamanan"];
    let roleIndex = 0, charIndex = 0, deleting = false;

    function tick() {
      const word = roles[roleIndex];
      if (!deleting) {
        charIndex++;
        typedEl.textContent = word.slice(0, charIndex);
        if (charIndex === word.length) {
          deleting = true;
          setTimeout(tick, 1500);
          return;
        }
        setTimeout(tick, 80);
      } else {
        charIndex--;
        typedEl.textContent = word.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(tick, 350);
          return;
        }
        setTimeout(tick, 40);
      }
    }
    tick();
  }

  const revealEls = document.querySelectorAll(".reveal");
  const skillCards = document.querySelectorAll(".skill-card");
  const counters = document.querySelectorAll(".count");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        revealObserver.unobserve(entry.target);

        if (entry.target.classList.contains("skill-card")) {
          const level = entry.target.getAttribute("data-skill") || 0;
          const fill = entry.target.querySelector(".skill-fill");
          if (fill) setTimeout(function () { fill.style.width = level + "%"; }, 120);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(function (el) { revealObserver.observe(el); });

    const statObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute("data-count"), 10) || 0;
        const duration = 1200;
        const start = performance.now();
        function step(now) {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased);
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        setTimeout(function () { el.textContent = target; }, duration + 150);
        statObserver.unobserve(el);
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { statObserver.observe(el); });

    const sections = document.querySelectorAll("section[id]");
    const navLinks = document.querySelectorAll(".nav-links a");
    const navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        navLinks.forEach(function (link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { navObserver.observe(s); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
    skillCards.forEach(function (card) {
      const fill = card.querySelector(".skill-fill");
      if (fill) fill.style.width = (card.getAttribute("data-skill") || 0) + "%";
    });
  }

  const nav = document.getElementById("nav");
  const progress = document.getElementById("scrollProgress");

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle("scrolled", y > 20);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const burger = document.getElementById("burger");
  const navLinksEl = document.getElementById("navLinks");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      const open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    navLinksEl.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  const themeToggle = document.getElementById("themeToggle");
  function getSavedTheme() {
    try { return localStorage.getItem("abi-theme"); } catch (e) { return null; }
  }
  function saveTheme(theme) {
    try { localStorage.setItem("abi-theme", theme); } catch (e) {}
  }
  const savedTheme = getSavedTheme();
  if (savedTheme === "light" || savedTheme === "dark") {
    html.setAttribute("data-theme", savedTheme);
  }
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      const next = html.getAttribute("data-theme") === "light" ? "dark" : "light";
      html.setAttribute("data-theme", next);
      saveTheme(next);
    });
  }

  const glow = document.getElementById("cursorGlow");
  if (glow && window.matchMedia("(pointer: fine)").matches) {
    let targetX = window.innerWidth / 2, targetY = window.innerHeight / 2;
    let currentX = targetX, currentY = targetY;
    let rafId = null;

    function loop() {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      glow.style.transform = "translate(" + (currentX - 260) + "px," + (currentY - 260) + "px)";
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener("mousemove", function (e) {
      targetX = e.clientX;
      targetY = e.clientY;
      glow.style.opacity = "1";
      if (!rafId) rafId = requestAnimationFrame(loop);
    }, { passive: true });

    document.addEventListener("mouseleave", function () { glow.style.opacity = "0"; });
  }

  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const submitBtn = document.getElementById("cf-submit");

  if (contactForm) {
    contactForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (!formStatus) return;

      const data = {
        name: (contactForm.elements.name.value || "").trim(),
        email: (contactForm.elements.email.value || "").trim(),
        message: (contactForm.elements.message.value || "").trim(),
        website: (contactForm.elements.website.value || "").trim()
      };

      formStatus.className = "form-status";

      if (data.name.length < 2) {
        formStatus.textContent = "Nama minimal 2 karakter.";
        formStatus.classList.add("err");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        formStatus.textContent = "Email belum valid.";
        formStatus.classList.add("err");
        return;
      }
      if (data.message.length < 5) {
        formStatus.textContent = "Pesan minimal 5 karakter.";
        formStatus.classList.add("err");
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      formStatus.textContent = "Mengirim pesan...";

      try {
        const res = await fetch("php/contact.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        });

        let result = null;
        try { result = await res.json(); } catch (e) { result = null; }

        if (!res.ok || !result || result.ok !== true) {
          if (!result) throw new Error("Form kontak butuh server PHP. Jalankan lewat php -S dulu ya.");
          throw new Error(result.message || "Pesan gagal dikirim.");
        }

        formStatus.textContent = result.message || "Pesan terkirim. Makasih ya!";
        formStatus.classList.add("ok");
        contactForm.reset();
      } catch (error) {
        formStatus.textContent = error.message || "Pesan gagal dikirim. Coba lagi ya.";
        formStatus.classList.add("err");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
})();
