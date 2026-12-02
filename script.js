(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const wide = () => window.matchMedia("(min-width: 861px)").matches;

  const intro = document.getElementById("intro");
  const progress = document.getElementById("progress");
  const pct = document.getElementById("pct");
  const railNum = document.getElementById("railNum");
  const railLabel = document.getElementById("railLabel");
  const chromeNum = document.getElementById("chromeNum");
  const chromeLabel = document.getElementById("chromeLabel");
  const speedVal = document.getElementById("speedVal");
  const speedBar = document.getElementById("speedBar");
  const hero = document.querySelector(".hero");
  const heroPoster = document.getElementById("heroPoster");
  const heroCanvas = document.getElementById("heroCanvas");
  const heroShade = document.getElementById("heroShade");
  const heroCopy = document.querySelector(".hero-copy");
  const frameNow = document.getElementById("frameNow");
  const frameEnd = document.getElementById("frameEnd");
  const manifesto = document.getElementById("manifesto");
  const words = manifesto ? [...manifesto.querySelectorAll("span")] : [];
  const hPin = document.getElementById("hPin");
  const hTrack = document.getElementById("hTrack");
  const cars = [...document.querySelectorAll(".car")];
  const chapters = [...document.querySelectorAll("[data-chapter]")];
  const navLinks = [...document.querySelectorAll(".desk-nav a")];
  const kinetics = [...document.querySelectorAll("[data-kinetic]")];
  const cursor = document.getElementById("cursor");
  const menuBtn = document.getElementById("menuBtn");
  const mobileNav = document.getElementById("mobileNav");
  const wheelSection = document.getElementById("llantas");
  const wheelImgs = [...document.querySelectorAll("#wheelVisual img")];
  const wheelName = document.getElementById("wheelName");
  const wheelSpec = document.getElementById("wheelSpec");
  const wheelIndex = document.getElementById("wheelIndex");
  const pinzaSection = document.getElementById("pinzas");
  const pinzaImgs = [...document.querySelectorAll("#pinzaVisual img")];
  const pinzaName = document.getElementById("pinzaName");
  const pinzaSpec = document.getElementById("pinzaSpec");
  const pinzaIndex = document.getElementById("pinzaIndex");
  const lapPath = document.getElementById("lapPath");
  const brandLetters = document.getElementById("brandLetters");
  const lapMarker = document.getElementById("lapMarker");
  const circuit = document.getElementById("circuito");
  const sectors = [...document.querySelectorAll(".sector")];
  const pins = [...document.querySelectorAll("[data-pin]")];
  const finish = document.querySelector(".finish");
  const finishCanvas = document.getElementById("finishCanvas");
  const finishShade = document.getElementById("finishShade");
  const finishCopy = document.querySelector(".finish-copy");
  const FRAME_COUNT = 95;
  const FINISH_COUNT = 71;

  const wheels = [
    ["Negra", "Diez radios. Calle y circuito."],
    ["Bronce", "Forjada. Acabado motorsport."],
    ["Plata", "Y-spoke. Firma VBR en el centro."],
    ["Grafito", "Perfil hondo. Luz de garaje."]
  ];
  const pinzas = [
    ["red", "Roja", "Monoblock. El disco evacua y la pinza muerde siempre en el mismo punto."],
    ["blue", "Azul", "La misma arquitectura, otra firma. Se reconoce desde la grada."],
    ["amber", "Ámbar", "Temperatura a la vista. Cambia el color. El trabajo, no."]
  ];
  let lapLength = 0;
  const heroFrames = new Array(FRAME_COUNT);
  const finishFrames = new Array(FINISH_COUNT);
  const heroCtx = heroCanvas ? heroCanvas.getContext("2d", { alpha: false }) : null;
  const finishCtx = finishCanvas ? finishCanvas.getContext("2d", { alpha: false }) : null;
  let heroDrawnImg = null;
  let heroWanted = 0;
  let finishDrawnImg = null;
  let finishWanted = 0;

  function splitChars(root) {
    root.querySelectorAll("[data-split]").forEach((el) => {
      if (el.dataset.ready) return;
      const text = el.textContent;
      el.setAttribute("aria-label", text.trim());
      const frag = document.createDocumentFragment();
      let i = 0;
      text.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(" "));
          return;
        }
        const word = document.createElement("span");
        word.className = "word";
        word.setAttribute("aria-hidden", "true");
        for (const ch of part) {
          const span = document.createElement("span");
          span.className = "ch";
          span.style.setProperty("--i", String(i++));
          span.textContent = ch;
          word.appendChild(span);
        }
        frag.appendChild(word);
      });
      el.textContent = "";
      el.appendChild(frag);
      el.dataset.ready = "1";
    });
  }

  splitChars(document);

  function frameSrc(index) {
    return "hero_frames/frame_" + String(index + 1).padStart(4, "0") + ".jpg";
  }

  function finishSrc(index) {
    return "finish_frames/frame_" + String(index + 1).padStart(4, "0") + ".jpg";
  }

  function nearestFrom(pool, index, count) {
    const direct = pool[index];
    if (direct && direct.complete && direct.naturalWidth) return direct;
    for (let step = 1; step < count; step++) {
      const before = pool[index - step];
      if (before && before.complete && before.naturalWidth) return before;
      const after = pool[index + step];
      if (after && after.complete && after.naturalWidth) return after;
    }
    return null;
  }

  function drawCover(canvas, ctx, img, drawnRef, focusY, biasX, maxDpr) {
    if (!canvas || !ctx || !img) return drawnRef;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr || 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      drawnRef = null;
    }
    if (img === drawnRef && w > 2) return drawnRef;
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = w / h;
    let dw;
    let dh;
    let dx;
    let dy;
    if (ir > cr) {
      dh = h;
      dw = h * ir;
      dx = (w - dw) * biasX;
      dy = 0;
    } else {
      dw = w;
      dh = w / ir;
      dx = 0;
      dy = (h - dh) * focusY;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    return img;
  }

  function drawHeroFrame(index) {
    const img = nearestFrom(heroFrames, index, FRAME_COUNT);
    if (!img) return;
    heroDrawnImg = drawCover(heroCanvas, heroCtx, img, heroDrawnImg, 0.42, 0.5);
  }

  function drawFinishFrame(index) {
    const img = nearestFrom(finishFrames, index, FINISH_COUNT);
    if (!img) return;
    finishDrawnImg = drawCover(finishCanvas, finishCtx, img, finishDrawnImg, 0.5, 0.5);
  }

  function preloadPool(pool, count, srcFn, onReady) {
    let next = 0;
    let inflight = 0;
    const limit = 5;
    function pump() {
      while (next < count && inflight < limit) {
        const index = next++;
        const img = new Image();
        img.decoding = "async";
        pool[index] = img;
        inflight += 1;
        img.onload = img.onerror = () => {
          inflight -= 1;
          onReady(index);
          pump();
        };
        img.src = srcFn(index);
      }
    }
    pump();
  }

  function preloadFrames() {
    if (reduce) return;
    if (heroCanvas) {
      preloadPool(heroFrames, FRAME_COUNT, frameSrc, (index) => {
        if (index === heroWanted || !heroDrawnImg) drawHeroFrame(heroWanted);
      });
    }
    if (finishCanvas) {
      preloadPool(finishFrames, FINISH_COUNT, finishSrc, (index) => {
        if (index === finishWanted || !finishDrawnImg) drawFinishFrame(finishWanted);
      });
    }
  }

  function playHeroType() {
    document.querySelectorAll(".hero [data-split]").forEach((el) => el.classList.add("play"));
  }

  if (reduce) {
    intro.remove();
    document.querySelectorAll("[data-split]").forEach((el) => el.classList.add("play"));
  } else {
    document.body.classList.add("locked");
    const introWord = intro.querySelector("[data-split]");
    if (introWord) introWord.classList.add("play");
    window.setTimeout(() => {
      intro.classList.add("go");
      intro.setAttribute("aria-hidden", "true");
      document.body.classList.remove("locked");
      playHeroType();
      window.setTimeout(() => intro.remove(), 900);
    }, 1500);
  }

  const splitObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("play");
      splitObserver.unobserve(entry.target);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll("[data-split]").forEach((el) => {
    if (el.closest(".hero") || el.closest(".intro")) return;
    splitObserver.observe(el);
  });

  if (fine && !reduce) document.body.classList.add("has-cursor");

  let skew = 0;
  let lastY = window.scrollY;
  let velocity = 0;
  let cursorX = window.innerWidth / 2;
  let cursorY = window.innerHeight / 2;
  let cursorTX = cursorX;
  let cursorTY = cursorY;
  let wheelAt = -1;
  let pinzaAt = -1;

  window.addEventListener("pointermove", (event) => {
    cursorTX = event.clientX;
    cursorTY = event.clientY;
  });

  document.addEventListener("pointerover", (event) => {
    cursor.classList.toggle("hot", Boolean(event.target.closest("a, button, .car")));
  });

  function layoutPin() {
    pins.forEach((pin) => {
      const track = pin.querySelector("[data-track]");
      if (!track) return;
      if (!wide() || reduce) {
        pin.style.height = "auto";
        track.style.transform = "none";
        return;
      }
      const distance = Math.max(0, track.scrollWidth - window.innerWidth);
      pin.style.height = window.innerHeight + distance + "px";
    });
  }

  function markHot(track) {
    const cards = [...track.children];
    const center = wide() ? window.innerWidth * 0.55 : track.getBoundingClientRect().left + track.clientWidth * 0.5;
    let best = 0;
    let bestDist = Infinity;
    cards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const dist = Math.abs(rect.left + rect.width * 0.5 - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = index;
      }
    });
    cards.forEach((card, index) => card.classList.toggle("hot", index === best));
  }

  function showPanel(imgs, index, labelEls, data) {
    imgs.forEach((img, i) => img.classList.toggle("on", i === index));
    if (!labelEls) return;
    labelEls.name.textContent = data[0];
    labelEls.spec.textContent = data[1];
    labelEls.index.textContent = String(index + 1).padStart(2, "0");
  }

  function paintScroll() {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, y / max));
    progress.style.width = (p * 100).toFixed(2) + "%";
    if (pct) pct.textContent = String(Math.round(p * 100)).padStart(3, "0");

    const delta = y - lastY;
    lastY = y;
    const instant = Math.min(360, Math.abs(delta) * 16);
    velocity += (instant - velocity) * 0.14;
    if (speedVal) speedVal.textContent = String(Math.round(velocity)).padStart(3, "0");
    if (speedBar) speedBar.style.transform = "scaleX(" + Math.min(1, velocity / 280).toFixed(3) + ")";
    if (!reduce) {
      const target = Math.max(-7, Math.min(7, delta * 0.08));
      skew += (target - skew) * 0.12;
      kinetics.forEach((el) => {
        el.style.transform = "skewY(" + skew.toFixed(2) + "deg)";
      });
    }

    const heroRect = hero.getBoundingClientRect();
    const heroTravel = Math.max(1, hero.offsetHeight - window.innerHeight);
    const heroP = Math.min(1, Math.max(0, -heroRect.top / heroTravel));
    if (!reduce && heroRect.bottom > -40 && heroRect.top < window.innerHeight + 40) {
      heroWanted = Math.min(FRAME_COUNT - 1, Math.round(heroP * (FRAME_COUNT - 1)));
      drawHeroFrame(heroWanted);
      if (frameNow) frameNow.textContent = String(heroWanted + 1).padStart(3, "0");
      if (frameEnd) frameEnd.textContent = String(FRAME_COUNT).padStart(3, "0");
      const copyFade = Math.max(0, 1 - Math.max(0, heroP - 0.08) / 0.22);
      if (heroCopy) heroCopy.style.opacity = copyFade.toFixed(3);
      if (heroShade) heroShade.style.opacity = Math.max(0.28, 1 - heroP * 0.7).toFixed(3);
    }

    if (wide() && !reduce && words.length) {
      const man = manifesto.closest("section");
      const manRect = man.getBoundingClientRect();
      const manMax = Math.max(1, man.offsetHeight - window.innerHeight);
      const manP = Math.min(1, Math.max(0, -manRect.top / manMax));
      let lit = -1;
      if (manRect.top < window.innerHeight * 0.85 && manRect.bottom > 0) lit = Math.round(manP * (words.length - 1));
      if (manRect.bottom < window.innerHeight * 0.3) lit = words.length;
      words.forEach((word, index) => word.classList.toggle("on", index <= lit));

      pins.forEach((pin) => {
        if (!wide()) return;
        const track = pin.querySelector("[data-track]");
        if (!track) return;
        const pinRect = pin.getBoundingClientRect();
        const travel = Math.max(1, pin.offsetHeight - window.innerHeight);
        const pinP = Math.min(1, Math.max(0, -pinRect.top / travel));
        const shift = Math.max(0, track.scrollWidth - window.innerWidth);
        track.style.transform = "translate3d(" + (-shift * pinP).toFixed(1) + "px,0,0)";
        markHot(track);
      });
    }

    if (!reduce && circuit && lapPath) {
      if (!lapLength) lapLength = lapPath.getTotalLength();
      const rect = circuit.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const travel = Math.max(1, circuit.offsetHeight - window.innerHeight);
        const lapP = Math.min(1, Math.max(0, -rect.top / travel));
        const split = 0.74;
        const trackP = Math.min(1, lapP / split);
        const logoP = lapP <= split ? 0 : (lapP - split) / (1 - split);
        lapPath.style.strokeDasharray = String(lapLength);
        lapPath.style.strokeDashoffset = String(lapLength * (1 - trackP));
        if (brandLetters) brandLetters.style.opacity = String(Math.min(1, logoP * 1.35));
        if (lapMarker) {
          const point = lapPath.getPointAtLength(lapLength * (logoP > 0 ? 1 : trackP));
          lapMarker.setAttribute("transform", "translate(" + point.x.toFixed(1) + " " + point.y.toFixed(1) + ")");
        }
        let sector = 0;
        if (trackP > 0.45) sector = 1;
        if (logoP > 0.05) sector = 2;
        sectors.forEach((item, index) => item.classList.toggle("on", index <= sector));
        circuit.classList.toggle("is-brand", logoP > 0.05);
      }
    }

    if (!reduce && finish && finishCanvas) {
      const rect = finish.getBoundingClientRect();
      if (rect.bottom > -40 && rect.top < window.innerHeight + 40) {
        const travel = Math.max(1, finish.offsetHeight - window.innerHeight);
        const fp = Math.min(1, Math.max(0, -rect.top / travel));
        finishWanted = Math.min(FINISH_COUNT - 1, Math.round(fp * (FINISH_COUNT - 1)));
        drawFinishFrame(finishWanted);
      }
    }

    if (!reduce) {
      paintStage(wheelSection, wheelImgs, wheels, wheelAt, (next) => { wheelAt = next; }, {
        name: wheelName,
        spec: wheelSpec,
        index: wheelIndex
      });
      paintStage(pinzaSection, pinzaImgs, pinzas, pinzaAt, (next) => { pinzaAt = next; }, {
        name: pinzaName,
        spec: pinzaSpec,
        index: pinzaIndex
      }, true);
      if (pinzaSection) {
        const rect = pinzaSection.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const travel = Math.max(1, pinzaSection.offsetHeight - window.innerHeight);
          const sp = Math.min(1, Math.max(0, -rect.top / travel));
          const spin = (sp * 360) - 18;
          pinzaSection.style.setProperty("--spin", spin.toFixed(2) + "deg");
        }
      }
    }

    if (typeof paintBlueprint === "function") paintBlueprint();

    let current = chapters[0];
    chapters.forEach((chapter) => {
      if (chapter.getBoundingClientRect().top < window.innerHeight * 0.46) current = chapter;
    });
    if (current) {
      if (railNum) railNum.textContent = current.dataset.chapter;
      if (railLabel) railLabel.textContent = current.dataset.label;
      if (chromeNum) chromeNum.textContent = current.dataset.chapter;
      if (chromeLabel) chromeLabel.textContent = current.dataset.label;
      navLinks.forEach((link) => {
        link.classList.toggle("is-on", link.getAttribute("href") === "#" + current.id);
      });
    }

  }

  function paintStage(section, imgs, data, current, setCurrent, labels, tone) {
    if (!section) return null;
    const rect = section.getBoundingClientRect();
    const travel = Math.max(1, section.offsetHeight - window.innerHeight);
    if (rect.bottom < 0 || rect.top > window.innerHeight) return null;
    const sp = Math.min(0.999, Math.max(0, -rect.top / travel));
    const index = Math.min(data.length - 1, Math.floor(sp * data.length));
    if (index !== current) {
      const row = tone ? [data[index][1], data[index][2]] : data[index];
      showPanel(imgs, index, labels, row);
      if (tone) section.dataset.tone = data[index][0];
      setCurrent(index);
    }
    return index;
  }

  function loop() {
    paintScroll();
    if (document.body.classList.contains("has-cursor")) {
      const dx = cursorTX - cursorX;
      const dy = cursorTY - cursorY;
      cursorX += dx * 0.34;
      cursorY += dy * 0.34;
      const ox = Math.max(-12, Math.min(12, dx * 0.42));
      const oy = Math.max(-12, Math.min(12, dy * 0.42));
      const rot = Math.max(-14, Math.min(14, dx * 0.55));
      cursor.style.transform = "translate(" + (cursorX + ox).toFixed(1) + "px, " + (cursorY + oy).toFixed(1) + "px) translate(-50%, -50%) rotate(" + rot.toFixed(1) + "deg)";
    }
    requestAnimationFrame(loop);
  }

  preloadFrames();

  menuBtn.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      document.body.classList.remove("nav-open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  document.querySelectorAll("a[href^='#']").forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href").slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  });

  document.querySelectorAll("[data-track]").forEach((track) => {
    track.addEventListener("scroll", () => {
      if (!wide()) markHot(track);
    }, { passive: true });
    if (!wide()) markHot(track);
  });

  window.addEventListener("resize", () => {
    layoutPin();
    if (!wide()) document.querySelectorAll("[data-track]").forEach(markHot);
  });
  window.addEventListener("load", layoutPin);
  document.querySelectorAll("[data-track] img").forEach((img) => img.addEventListener("load", layoutPin));
  layoutPin();

  const machine = document.getElementById("conjunto");
  const machineStage = document.getElementById("machineStage");
  const blueprint = document.getElementById("blueprint");
  const drawPct = document.getElementById("drawPct");
  const drawPart = document.getElementById("drawPart");
  const machineSpecs = [...document.querySelectorAll("#machineSpecs li")];
  const drawPaths = blueprint ? [...blueprint.querySelectorAll(".draw")] : [];
  const pathMeta = drawPaths.map((path) => {
    const length = path.getTotalLength ? path.getTotalLength() : 0;
    if (!reduce && length) {
      path.style.strokeDasharray = String(length);
      path.style.strokeDashoffset = String(length);
    }
    return { path, length, part: path.dataset.part || "guide" };
  });
  const totalDraw = pathMeta.reduce((sum, item) => sum + item.length, 0) || 1;

  function paintBlueprint() {
    if (!machine || !pathMeta.length) return;
    const rect = machine.getBoundingClientRect();
    const travel = Math.max(1, machine.offsetHeight - window.innerHeight);
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const p = reduce ? 1 : Math.min(1, Math.max(0, -rect.top / travel));
    let drawn = totalDraw * p;
    let activePart = "guide";
    pathMeta.forEach((item) => {
      if (!item.length) return;
      const visible = Math.max(0, Math.min(item.length, drawn));
      item.path.style.strokeDashoffset = String(item.length - visible);
      if (visible > 0) activePart = item.part;
      drawn -= item.length;
    });
    if (drawPct) drawPct.textContent = String(Math.round(p * 100)).padStart(3, "0");
    if (drawPart) {
      drawPart.textContent = activePart === "guide" ? "Guía" : activePart;
    }
    if (machineStage) machineStage.dataset.part = activePart;
    const rank = { guide: 0, llanta: 1, disco: 2, pinza: 3 };
    const level = rank[activePart] || 0;
    machineSpecs.forEach((item) => {
      const part = item.dataset.part;
      item.classList.toggle("on", rank[part] <= level && level > 0);
    });
  }

  requestAnimationFrame(loop);
})();
