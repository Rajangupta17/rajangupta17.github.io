// ---------- Export mode (for HTML to Framer): index.html?export ----------
if (location.search.includes("export")) {
  document.documentElement.classList.add("export-mode");
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".counter").forEach((c) => (c.textContent = (+c.dataset.to).toLocaleString("en-IN")));
    const t = document.querySelector(".typing"); if (t) t.textContent = t.dataset.words.split("|")[0];
  });
}

// ---------- Typing roles ----------
(function () {
  const el = document.querySelector(".typing");
  if (!el || location.search.includes("export")) return;
  const words = el.dataset.words.split("|");
  let w = 0, i = 0, deleting = false;
  function tick() {
    const word = words[w];
    el.textContent = word.slice(0, i);
    if (!deleting && i < word.length) i++;
    else if (deleting && i > 0) i--;
    else if (!deleting) { deleting = true; return setTimeout(tick, 1400); }
    else { deleting = false; w = (w + 1) % words.length; }
    setTimeout(tick, deleting ? 45 : 85);
  }
  tick();
})();

// ---------- Reveal on scroll ----------
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el, n) => {
  el.style.transitionDelay = (n % 4) * 80 + "ms";
  io.observe(el);
});

// ---------- Mobile menu ----------
const menuBtn = document.querySelector(".menu-btn");
const links = document.querySelector(".nav-links");
menuBtn?.addEventListener("click", () => links.classList.toggle("open"));
links?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => links.classList.remove("open")));

// ---------- Work filters ----------
document.querySelectorAll(".filters button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filters button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    document.querySelectorAll(".work").forEach((card) => {
      card.classList.toggle("hide", f !== "all" && card.dataset.cat !== f);
    });
  });
});

// ---------- Video cards: put a YouTube video ID in data-video ----------
document.querySelectorAll(".media[data-video]").forEach((media) => {
  const id = media.dataset.video.trim();
  const btn = media.querySelector(".play");
  if (!id) return;                       // no video yet -> keep placeholder
  media.querySelector(".placeholder-note")?.remove();
  media.style.background = `center / cover no-repeat url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
  btn?.addEventListener("click", () => {
    media.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1" allow="autoplay; encrypted-media" allowfullscreen title="Video"></iframe>`;
  });
});

// ---------- Service card glow follows mouse ----------
document.querySelectorAll(".svc").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - r.left + "px");
    card.style.setProperty("--my", e.clientY - r.top + "px");
  });
});

// ---------- Contact form: sends straight to Rajan's Gmail (FormSubmit, free) ----------
// First message ever: FormSubmit emails an "Activate form" link to the inbox below. Click it once.
const FORM_EMAIL = "rajangupttta9554@gmail.com";
document.getElementById("contactForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  const btn = f.querySelector('button[type="submit"]');
  const status = f.querySelector(".form-status");
  if (f._honey && f._honey.value) return; // spam bot
  const old = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
  status.className = "form-status";
  status.textContent = "";
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${FORM_EMAIL}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name: f.name.value,
        email: f.email.value,
        service: f.service.value || "Not selected",
        message: f.message.value,
        _subject: `Portfolio enquiry from ${f.name.value}`,
        _replyto: f.email.value,
        _template: "table",
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || String(data.success) === "false") throw new Error(data.message || "Send failed");
    status.classList.add("ok");
    status.textContent = "Thanks! Your message has been sent. I'll reply soon.";
    f.reset();
  } catch (err) {
    status.classList.add("err");
    status.innerHTML = `Couldn't send right now. Please email me at <a href="mailto:${FORM_EMAIL}">${FORM_EMAIL}</a>.`;
  } finally {
    btn.disabled = false;
    btn.innerHTML = old;
  }
});

// ---------- Count-up numbers ----------
const cio = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.to, start = performance.now(), dur = 1400;
    (function step(now) {
      const k = Math.min(1, (now - start) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString("en-IN");
      if (k < 1) requestAnimationFrame(step);
    })(start);
    cio.unobserve(el);
  });
}, { threshold: 0.5 });
if (!location.search.includes("export")) document.querySelectorAll(".counter").forEach((el) => cio.observe(el));

// ---------- Work by service tabs ----------
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active"); tab.setAttribute("aria-selected", "true");
    document.getElementById(tab.dataset.tab)?.classList.add("active");
    if (window.innerWidth <= 900) tab.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  });
});
