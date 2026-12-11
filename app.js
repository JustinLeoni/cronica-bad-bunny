(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- progreso de lectura ---------- */
  const bar = $("#progressBar");
  const article = $(".article");
  function updateProgress() {
    if (!bar || !article) return;
    const rect = article.getBoundingClientRect();
    const total = article.offsetHeight - window.innerHeight;
    const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
    bar.style.width = (total > 0 ? (scrolled / total) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  /* ---------- menú móvil ---------- */
  const drawer = $("#drawer");
  const scrim = $("#scrim");
  const menuBtn = $("#menuBtn");
  function openDrawer() {
    drawer.hidden = false;
    scrim.hidden = false;
    requestAnimationFrame(() => {
      drawer.classList.add("open");
      scrim.classList.add("open");
    });
    menuBtn.setAttribute("aria-expanded", "true");
  }
  function closeDrawer() {
    drawer.classList.remove("open");
    scrim.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    setTimeout(() => {
      drawer.hidden = true;
      scrim.hidden = true;
    }, 250);
  }
  if (menuBtn) menuBtn.addEventListener("click", openDrawer);
  if (scrim) scrim.addEventListener("click", closeDrawer);
  const drawerClose = $("#drawerClose");
  if (drawerClose) drawerClose.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDrawer();
      closeLightbox();
    }
  });

  /* ---------- enlaces de compartir con la URL actual ---------- */
  const url = encodeURIComponent(location.href);
  const title = encodeURIComponent("Una noche al ritmo de Bad Bunny");
  $$(".rail a, .share-inline a").forEach((a) => {
    let href = a.getAttribute("href") || "";
    if (href.includes("facebook.com/sharer")) a.href = href + url;
    else if (href.includes("t.me/share")) a.href = href + url;
    else if (href.includes("twitter.com/intent")) a.href = href + "&url=" + url;
    else if (href.includes("whatsapp.com")) a.href = href + "%20" + url;
    else if (href.startsWith("mailto:")) a.href = href + "&body=" + url;
  });

  /* ---------- aviso ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  /* ---------- copiar enlace ---------- */
  $$(".js-copy, #copyBtn").forEach((copyBtn) => {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        toast("Enlace copiado al portapapeles");
      } catch (err) {
        toast("Copia este enlace: " + location.href);
      }
    });
  });

  /* ---------- guardar ---------- */
  const saveBtn = $("#saveBtn");
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      const pressed = saveBtn.getAttribute("aria-pressed") === "true";
      saveBtn.setAttribute("aria-pressed", String(!pressed));
      toast(pressed ? "Artículo eliminado de Mi DL" : "Artículo guardado en Mi DL");
    });
  }

  /* ---------- boletín ---------- */
  const nlForm = $("#nlForm");
  if (nlForm) {
    nlForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = nlForm.querySelector("input");
      if (!input.value.includes("@")) {
        input.focus();
        return;
      }
      $("#nlMsg").textContent = "Listo: te suscribimos con " + input.value + ".";
      nlForm.reset();
      toast("Suscripción confirmada");
    });
  }

  /* ---------- comentarios ---------- */
  const commentForm = $("#commentForm");
  const commentList = $("#commentList");
  if (commentForm && commentList) {
    commentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("#commentInput");
      const text = input.value.trim();
      if (!text) return;
      const li = document.createElement("li");
      const p = document.createElement("p");
      p.textContent = text;
      li.innerHTML =
        '<span class="avatar" aria-hidden="true">TÚ</span><div>' +
        '<div class="comment-top"><strong>Tú</strong><span>ahora mismo</span></div></div>';
      li.querySelector("div").appendChild(p);
      const like = document.createElement("button");
      like.className = "like";
      like.textContent = "Me gusta · 0";
      li.querySelector("div").appendChild(like);
      commentList.prepend(li);
      input.value = "";
      const counter = $(".comments-head h2 span");
      if (counter) {
        const n = Number(counter.textContent.replace(/\D/g, "")) + 1;
        counter.textContent = "(" + n + ")";
      }
      toast("Comentario publicado");
      bindLikes(li);
    });
  }

  function bindLikes(scope) {
    $$(".like", scope).forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", () => {
        const m = btn.textContent.match(/(\d+)$/);
        const n = m ? Number(m[1]) + 1 : 1;
        btn.textContent = "Me gusta · " + n;
      });
    });
  }
  bindLikes(document);

  /* ---------- visor de imágenes ---------- */
  let lightbox = null;
  function buildLightbox() {
    lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.innerHTML =
      '<button class="lb-close" aria-label="Cerrar imagem">✕</button>' +
      '<figure><img alt=""><figcaption></figcaption></figure>';
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.classList.contains("lb-close")) closeLightbox();
    });
    document.body.appendChild(lightbox);
  }
  function openLightbox(src, alt, caption) {
    if (!lightbox) buildLightbox();
    const img = lightbox.querySelector("img");
    img.src = src;
    img.alt = alt || "";
    lightbox.querySelector("figcaption").innerHTML = caption || "";
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }
  $$(".hero-figure img, .inline-figure img").forEach((img) => {
    img.style.cursor = "zoom-in";
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", "Ampliar imagen: " + (img.alt || ""));
    const open = () => {
      const fig = img.closest("figure");
      const cap = fig.querySelector("figcaption");
      openLightbox(img.src, img.alt, cap ? cap.innerHTML : "");
    };
    img.addEventListener("click", open);
    img.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });

  const expand = $(".expand");
  if (expand) {
    expand.addEventListener("click", () => {
      const img = $(".hero-figure img");
      const cap = $(".hero-figure figcaption");
      openLightbox(img.src, img.alt, cap ? cap.innerHTML : "");
    });
  }
})();