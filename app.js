/* ==========================================================================
   DESPORFISIO — SITE CONCEITO INTERACTIVE ENGINE
   1. Smooth RGB full-background color morphing across sections & logo cards
   2. Hero specialty variant switcher + 500ms post-load 3D sway
   3. Mouse depth parallax (data-depth 0..1, near blur, 1/4 wall shadows)
   4. Scroll-driven 48-frame WebP physiotherapy animation on <canvas>
   5. Floating articulated physiotherapy companion icon driven by scroll
   6. Interactive patient symptom triage + scroll-revealed footer aqua-gel
   ========================================================================== */

(() => {
  // Keep interactive depth parallax, subtle ambient float, and 3D transitions active
  // on all computers (including Windows machines with OS "Animation effects" off).
  const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  /* ------------------------------------------------------------------------
     HELPERS
     ------------------------------------------------------------------------ */
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (t) => {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  };

  function hexToRgb(hex) {
    const clean = hex.replace("#", "").trim();
    const num = parseInt(clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  /* ------------------------------------------------------------------------
     1. HERO VARIANT SWITCHER (Changes centerpiece, giant word, copy & BG!)
     ------------------------------------------------------------------------ */
  const VARIANTS = {
    ortopedia: {
      word: "DESPORFISIO",
      bg: "#0E7C72",
      accent: "#8BF6E7",
      img: "assets/img/hero-ortopedia.png",
      bandImg: "assets/img/prop-faixa.png",
      ballImg: "assets/img/prop-esfera.png",
      alt: "Escultura 3D representando Fisioterapia Ortopédica e alinhamento da coluna",
      title: "Fisioterapia Ortopédica",
      desc: "Alívio da dor, alinhamento da coluna e recuperação articular.",
      lead: "Fisioterapia humana, clara e personalizada do primeiro dia até a sua alta. Escolha o foco do seu cuidado e role para descobrir como seu corpo se recupera.",
    },
    pilates: {
      word: "PILATES",
      bg: "#A34B38",
      accent: "#FFD4C2",
      img: "assets/img/hero-pilates.png",
      bandImg: "assets/img/prop-faixa-pilates.webp",
      ballImg: "assets/img/prop-esfera-pilates.webp",
      alt: "Escultura 3D de Pilates Clínico em terracota e anel champanhe",
      title: "Pilates Clínico & Postura",
      desc: "Core forte, flexibilidade e proteção ativa para sua coluna.",
      lead: "Nosso estúdio de Pilates Clínico une precisão fisioterapêutica e movimento fluido em aparelhos para fortalecer sem sobrecarregar.",
    },
    esportiva: {
      word: "ESPORTIVA",
      bg: "#194C7F",
      accent: "#90D3FF",
      img: "assets/img/hero-esportiva.png",
      bandImg: "assets/img/prop-faixa-esportiva.webp",
      ballImg: "assets/img/prop-esfera-esportiva.webp",
      alt: "Escultura 3D cinética azul cobalto representando Fisioterapia Esportiva",
      title: "Reabilitação Esportiva",
      desc: "Retorno seguro ao esporte com força, estabilidade e pliometria.",
      lead: "Do tênis à corrida e musculação: tratamos a causa biomecânica da lesão para você voltar a treinar com potência e confiança.",
    },
    miofascial: {
      word: "MIOFASCIAL",
      bg: "#543670",
      accent: "#E4C5FF",
      img: "assets/img/hero-miofascial.png",
      bandImg: "assets/img/prop-faixa-miofascial.webp",
      ballImg: "assets/img/prop-esfera-miofascial.webp",
      alt: "Escultura 3D de esferas miofasciais ametista e onda lavanda",
      title: "Liberação Miofascial",
      desc: "Soltura profunda de tensões, pontos-gatilho e rigidez diária.",
      lead: "Alívio inteligente para ombros, lombar e músculos sobrecarregados — combinando terapia manual, mobilidade e recursos clínicos modernos.",
    },
  };

  let activeHeroVariant = "ortopedia";
  const heroSection = document.getElementById("inicio");
  const heroGiantWord = document.getElementById("hero-giant-word");
  const heroMainImg = document.getElementById("hero-main-img");
  const heroPillTitle = document.getElementById("hero-pill-title");
  const heroPillDesc = document.getElementById("hero-pill-desc");
  const heroLead = document.getElementById("hero-lead");
  const heroProps = Array.from(document.querySelectorAll(".p-prop[data-prop-type]"));
  const variantBtns = document.querySelectorAll(".variant-btn");

  // Preload alternate hero sculptures and colored bands/balls for instant category switching
  window.addEventListener("load", () => {
    Object.values(VARIANTS).forEach((v) => {
      [v.img, v.bandImg, v.ballImg].forEach((src) => {
        const pre = new Image();
        pre.src = src;
      });
    });
  });

  // Trigger 3D intro sway 500ms after page opens (SKILL.md §54)
  if (heroMainImg) {
    setTimeout(() => {
      heroMainImg.classList.add("is-intro-spin");
    }, 500);
  }

  let variantSwapTimer = null;
  variantBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.variant;
      if (!VARIANTS[key] || key === activeHeroVariant) return;
      activeHeroVariant = key;
      const v = VARIANTS[key];

      variantBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", String(on));
      });

      // Update hero section theme color immediately
      heroSection.dataset.bg = v.bg;
      heroSection.dataset.accent = v.accent;
      setColorTarget(v.bg, v.accent, false);

      // Smooth visual cross-swap for centerpiece, giant word, AND floating bands/balls
      heroMainImg.classList.remove("is-intro-spin");
      heroMainImg.classList.add("is-swapping");
      heroGiantWord.classList.add("is-swapping");
      heroProps.forEach((p) => p.classList.add("is-prop-swapping"));

      if (variantSwapTimer) clearTimeout(variantSwapTimer);
      variantSwapTimer = setTimeout(() => {
        heroMainImg.src = v.img;
        heroMainImg.alt = v.alt;
        heroGiantWord.textContent = v.word;
        heroPillTitle.textContent = v.title;
        heroPillDesc.textContent = v.desc;
        heroLead.textContent = v.lead;

        heroProps.forEach((p) => {
          const type = p.dataset.propType;
          p.src = type === "faixa" ? v.bandImg : v.ballImg;
          p.classList.remove("is-prop-swapping");
        });

        heroMainImg.classList.remove("is-swapping");
        heroGiantWord.classList.remove("is-swapping");
      }, 210);
    });
  });

  /* ------------------------------------------------------------------------
     2. CONTINUOUS FULL-PAGE BACKGROUND COLOR MORPH ENGINE
        Smoothly interpolates background RGB as you scroll through sections
        AND morphs immediately when scrolling/hovering across Logo Cards!
     ------------------------------------------------------------------------ */
  const rootEl = document.documentElement;
  const themeSections = Array.from(document.querySelectorAll(".section-theme"));
  const logoCards = Array.from(document.querySelectorAll(".logo-card"));
  const specialtyCards = Array.from(document.querySelectorAll(".specialty-card"));

  let currentRgb = hexToRgb("#0E7C72");
  let targetRgb = [...currentRgb];
  let hoveredCardColor = null;
  let hoveredCardAccent = null;

  function setColorTarget(hex, accentHex, isLight = false) {
    targetRgb = hexToRgb(hex);
    if (accentHex) {
      rootEl.style.setProperty("--accent-hex", accentHex);
    }
    document.body.classList.toggle("is-light-theme", Boolean(isLight));
  }

  // Hovering ANY logo card in Journey or Specialties dynamically tints the entire page!
  logoCards.forEach((card) => {
    card.addEventListener("pointerenter", () => {
      if (isTouchDevice) return;
      hoveredCardColor = card.dataset.cardColor || null;
      hoveredCardAccent = card.dataset.accent || null;
      if (hoveredCardColor) {
        setColorTarget(hoveredCardColor, hoveredCardAccent, false);
      }
      if (card.dataset.pose !== undefined) {
        companionHoverPose = parseInt(card.dataset.pose, 10);
      }
    });

    card.addEventListener("pointerleave", () => {
      hoveredCardColor = null;
      hoveredCardAccent = null;
      companionHoverPose = null;
      computeScrollColorTarget();
    });
  });

  function computeScrollColorTarget() {
    if (hoveredCardColor) return;

    const vh = window.innerHeight;
    const midY = vh * 0.48;

    // First check if a Specialty Card (Section 4) is prominently in the viewport center!
    for (const card of specialtyCards) {
      const r = card.getBoundingClientRect();
      const inFocus = r.top < vh * 0.56 && r.bottom > vh * 0.34;
      card.classList.toggle("is-in-focus", inFocus);
      if (inFocus && card.dataset.cardColor) {
        setColorTarget(card.dataset.cardColor, card.dataset.accent, false);
        updateCompanionLabel("04 · " + (card.querySelector("h3")?.textContent.split(" ")[0] || "Especialidade"), "Cartão ativo · cor adaptada");
        return;
      }
    }

    // Highlight active journey card subtly while scrolling
    document.querySelectorAll(".journey-card").forEach((jc) => {
      const r = jc.getBoundingClientRect();
      jc.classList.toggle("is-in-focus", r.top < vh * 0.68 && r.bottom > vh * 0.28);
    });

    // Interpolate smoothly between adjacent page sections based on scroll position
    let activeIdx = 0;
    for (let i = 0; i < themeSections.length; i++) {
      const r = themeSections[i].getBoundingClientRect();
      if (r.top <= midY) activeIdx = i;
    }

    const currSec = themeSections[activeIdx];
    const nextSec = themeSections[Math.min(activeIdx + 1, themeSections.length - 1)];
    const currRgb = hexToRgb(currSec.dataset.bg);
    const nextRgb = hexToRgb(nextSec.dataset.bg);

    // Blend smoothly as the next section enters.
    // For the dark-to-light footer transition, wait until the footer rises further so Section 6 stays crisp and dark first.
    let blend = 0;
    if (currSec !== nextSec) {
      const nextRect = nextSec.getBoundingClientRect();
      const nextIsLight = nextSec.dataset.light === "true";
      const startY = nextIsLight ? vh * 0.56 : vh * 0.82;
      const transitionBand = nextIsLight ? vh * 0.34 : vh * 0.55;
      blend = clamp((startY - nextRect.top) / transitionBand, 0, 1);
      blend = smoothstep(blend);
    }

    targetRgb = [
      lerp(currRgb[0], nextRgb[0], blend),
      lerp(currRgb[1], nextRgb[1], blend),
      lerp(currRgb[2], nextRgb[2], blend),
    ];

    const dominantSec = blend > 0.52 ? nextSec : currSec;
    const isLight = dominantSec.dataset.light === "true";
    rootEl.style.setProperty("--accent-hex", dominantSec.dataset.accent || "#8BF6E7");
    document.body.classList.toggle("is-light-theme", isLight);

    if (dominantSec.dataset.label) {
      updateCompanionLabel(dominantSec.dataset.label, dominantSec.dataset.sub || "");
    }
  }

  /* ------------------------------------------------------------------------
     3. FLOATING ARTICULATED PHYSIOTHERAPY COMPANION ICON (Moves on Scroll!)
     ------------------------------------------------------------------------ */
  const companionLabelEl = document.getElementById("companion-label");
  const companionSubEl = document.getElementById("companion-sub");
  const progressRing = document.getElementById("pc-progress-ring");
  const pcFigure = document.getElementById("pc-figure");
  const pcLegR = document.getElementById("pc-leg-r");
  const pcLegL = document.getElementById("pc-leg-l");
  const pcArmG = document.getElementById("pc-arm-g");
  const pcArmU = document.getElementById("pc-arm-u");
  const pcSpine = document.getElementById("pc-spine");
  const pcHead = document.getElementById("pc-head");
  const pcV1 = document.getElementById("pc-v1");
  const pcV2 = document.getElementById("pc-v2");
  const pcV3 = document.getElementById("pc-v3");
  const companionBtn = document.getElementById("companion-cycle");

  let companionHoverPose = null;
  let currentCompanionT = 0;

  function updateCompanionLabel(title, sub) {
    if (companionLabelEl && companionLabelEl.textContent !== title) {
      companionLabelEl.textContent = title;
    }
    if (companionSubEl && companionSubEl.textContent !== sub) {
      companionSubEl.textContent = sub;
    }
  }

  // Clicking the companion smoothly scrolls to the next section (or back to top at footer)
  if (companionBtn) {
    companionBtn.addEventListener("click", () => {
      const scrollY = window.scrollY + window.innerHeight * 0.35;
      const next = themeSections.find((sec) => sec.offsetTop > scrollY + 40);
      if (next) {
        next.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  // 5 biomechanical key poses for the SVG physiotherapy companion icon
  const COMP_POSES = [
    // 0: Hero relaxed standing stretch
    { hip: [56, 66], mid: [58, 54], sh: [60, 42], hd: [61, 30], kL: [50, 80], fL: [46, 94], kR: [62, 80], fR: [66, 94], eG: [46, 52], hG: [38, 64], eU: [74, 34], hU: [82, 20] },
    // 1: Curled tension -> decompression
    { hip: [44, 68], mid: [44, 54], sh: [56, 46], hd: [67, 50], kL: [54, 76], fL: [46, 92], kR: [60, 78], fR: [54, 93], eG: [64, 59], hG: [58, 69], eU: [60, 56], hU: [52, 52] },
    // 2: Pilates bridge / balance open chest
    { hip: [54, 64], mid: [60, 52], sh: [66, 42], hd: [74, 36], kL: [44, 78], fL: [34, 92], kR: [50, 80], fR: [44, 94], eG: [70, 58], hG: [74, 76], eU: [56, 30], hU: [44, 22] },
    // 3: Athletic dynamic stride / sports rehab
    { hip: [52, 62], mid: [60, 52], sh: [67, 43], hd: [76, 38], kL: [40, 74], fL: [26, 84], kR: [64, 76], fR: [74, 92], eG: [74, 56], hG: [84, 64], eU: [55, 36], hU: [44, 28] },
    // 4: Signature Desporfisio side-plank star stretch!
    { hip: [53, 68], mid: [60, 59], sh: [67, 51], hd: [76, 52], kL: [40, 80], fL: [28, 92], kR: [44, 82], fR: [34, 94], eG: [72, 70], hG: [76, 90], eU: [67, 34], hU: [67, 17] },
  ];

  function interpPose(pA, pB, u) {
    const out = {};
    for (const k in pA) {
      out[k] = [lerp(pA[k][0], pB[k][0], u), lerp(pA[k][1], pB[k][1], u)];
    }
    return out;
  }

  function renderCompanionIcon(globalProgress) {
    if (!pcSpine) return;
    const circ = 326.7;
    if (progressRing) {
      progressRing.style.strokeDashoffset = (circ * (1 - globalProgress)).toFixed(1);
    }

    const targetPoseFloat = companionHoverPose !== null
      ? clamp(companionHoverPose, 0, COMP_POSES.length - 1)
      : globalProgress * (COMP_POSES.length - 1);

    currentCompanionT = lerp(currentCompanionT, targetPoseFloat, 0.14);

    const idxA = Math.min(COMP_POSES.length - 2, Math.floor(currentCompanionT));
    const idxB = idxA + 1;
    const localU = smoothstep(currentCompanionT - idxA);
    const p = interpPose(COMP_POSES[idxA], COMP_POSES[idxB], localU);

    pcLegR.setAttribute("d", `M ${p.hip[0]} ${p.hip[1]} L ${p.kR[0]} ${p.kR[1]} L ${p.fR[0]} ${p.fR[1]}`);
    pcLegL.setAttribute("d", `M ${p.hip[0]} ${p.hip[1]} L ${p.kL[0]} ${p.kL[1]} L ${p.fL[0]} ${p.fL[1]}`);
    pcArmG.setAttribute("d", `M ${p.sh[0]} ${p.sh[1]} L ${p.eG[0]} ${p.eG[1]} L ${p.hG[0]} ${p.hG[1]}`);
    pcArmU.setAttribute("d", `M ${p.sh[0]} ${p.sh[1]} L ${p.eU[0]} ${p.eU[1]} L ${p.hU[0]} ${p.hU[1]}`);
    pcSpine.setAttribute("d", `M ${p.hip[0]} ${p.hip[1]} Q ${p.mid[0]} ${p.mid[1]} ${p.sh[0]} ${p.sh[1]}`);
    pcHead.setAttribute("cx", p.hd[0].toFixed(1));
    pcHead.setAttribute("cy", p.hd[1].toFixed(1));

    // Glowing vertebrae along spine
    pcV1.setAttribute("cx", lerp(p.hip[0], p.mid[0], 0.4).toFixed(1));
    pcV1.setAttribute("cy", lerp(p.hip[1], p.mid[1], 0.4).toFixed(1));
    pcV2.setAttribute("cx", p.mid[0].toFixed(1));
    pcV2.setAttribute("cy", p.mid[1].toFixed(1));
    pcV3.setAttribute("cx", lerp(p.mid[0], p.sh[0], 0.65).toFixed(1));
    pcV3.setAttribute("cy", lerp(p.mid[1], p.sh[1], 0.65).toFixed(1));

    // Subtle organic breathing & scroll sway
    if (pcFigure) {
      const sway = Math.sin(globalProgress * Math.PI * 6) * 3.5;
      pcFigure.setAttribute("transform", `rotate(${sway.toFixed(2)} 60 60)`);
    }
  }

  /* ------------------------------------------------------------------------
     4. SCROLL-DRIVEN 48-FRAME WEBP SEQUENCE ON <CANVAS>
        (Follows references/sequencia-por-rolagem.md faithfully!)
     ------------------------------------------------------------------------ */
  const seqSection = document.getElementById("movimento");
  const seqCanvas = document.getElementById("movimento-canvas");
  const seqStages = Array.from(document.querySelectorAll(".seq-stage"));
  const seqBarFill = document.getElementById("seq-bar-fill");
  const seqPercent = document.getElementById("seq-percent");
  const seqPhaseChip = document.getElementById("seq-phase-chip");

  const FRAME_COUNT = 48;
  const seqFrames = Array.from({ length: FRAME_COUNT }, (_, i) => {
    const img = new Image();
    img.src = `assets/seq/movimento/${String(i + 1).padStart(4, "0")}.webp`;
    return img;
  });

  let drawnFrame = -1;
  const seqCtx = seqCanvas ? seqCanvas.getContext("2d") : null;

  function drawSeqFrame(index) {
    if (!seqCtx) return;
    const i = clamp(index, 0, FRAME_COUNT - 1);
    const img = seqFrames[i];
    if (!img || !img.complete || !img.naturalWidth || i === drawnFrame) return;
    if (seqCanvas.width !== img.naturalWidth) seqCanvas.width = img.naturalWidth;
    if (seqCanvas.height !== img.naturalHeight) seqCanvas.height = img.naturalHeight;
    seqCtx.clearRect(0, 0, seqCanvas.width, seqCanvas.height);
    seqCtx.drawImage(img, 0, 0);
    drawnFrame = i;
  }

  seqFrames[0].onload = () => {
    updateSequenceOnScroll();
  };

  function updateSequenceOnScroll() {
    if (!seqSection) return;
    const r = seqSection.getBoundingClientRect();
    const total = Math.max(1, seqSection.offsetHeight - window.innerHeight);
    // Direct user-driven scroll scrubbing always follows scroll position smoothly (0..1)
    const p = clamp(-r.top / total, 0, 1);

    drawSeqFrame(Math.round(p * (FRAME_COUNT - 1)));

    const pct = Math.round(p * 100);
    if (seqBarFill) seqBarFill.style.width = `${pct}%`;
    if (seqPercent) seqPercent.textContent = `${pct}% · Alinhamento`;

    const activeStage = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
    seqStages.forEach((st, idx) => st.classList.toggle("is-active", idx === activeStage));

    if (seqPhaseChip) {
      const chips = [
        "Fase 1 · Identificando a tensão",
        "Fase 2 · Descompressão & alívio",
        "Fase 3 · Movimento livre Desporfisio",
      ];
      seqPhaseChip.textContent = chips[activeStage];
    }
  }

  /* ------------------------------------------------------------------------
     5. HERO TRAVELING TRANSITION + DEPTH MOUSE PARALLAX + 1/4 WALL SHADOW
     ------------------------------------------------------------------------ */
  const parallaxLayers = Array.from(document.querySelectorAll("[data-depth]"));
  const heroStage = document.getElementById("hero-stage");
  const heroObjWrap = document.getElementById("hero-object-wrap");
  const heroWallShadow = document.getElementById("hero-wall-shadow");
  const cardWallShadows = Array.from(document.querySelectorAll(".card-wall-shadow"));
  const stageGlowA = document.querySelector(".stage-bg__glow--a");

  let mouseX = 0;
  let mouseY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;
  let hasMouseMoved = false;

  const onPointer = (e) => {
    if (e.pointerType === "touch") return;
    hasMouseMoved = true;
    mouseX = e.clientX / window.innerWidth - 0.5;
    mouseY = e.clientY / window.innerHeight - 0.5;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("mousemove", onPointer, { passive: true });

  /* ------------------------------------------------------------------------
     6. FOOTER AQUA-GEL TEXTURE SCROLL REVEAL (SKILL.md §65-70)
     ------------------------------------------------------------------------ */
  const footerStage = document.getElementById("footer-logo-stage");
  const footerGelMask = document.getElementById("footer-logo-gel-mask");

  function updateFooterGel() {
    if (!footerStage || !footerGelMask) return;
    const r = footerStage.getBoundingClientRect();
    const vh = window.innerHeight;
    // Starts cleanly as the footer logo enters lower 92% of viewport and finishes when comfortably visible
    const progress = clamp((vh * 0.92 - r.top) / (vh * 0.44), 0, 1);
    const eased = smoothstep(progress);
    const bottomInset = (1 - eased) * 100;
    footerGelMask.style.clipPath = `inset(0 0 ${bottomInset.toFixed(1)}% 0)`;
  }

  /* ------------------------------------------------------------------------
     7. INTERACTIVE SELF-EXPLANATORY PATIENT TRIAGE
     ------------------------------------------------------------------------ */
  const TRIAGE_DATA = {
    coluna: {
      tag: "Ortopedia + Postura",
      title: "Fisioterapia Ortopédica & Reeducação Postural",
      desc: "Identificamos exatamente qual movimento ou hábito sobrecarrega sua cervical ou lombar. Na 1ª sessão você já recebe manobras de alívio seguro e orientações práticas para dormir e trabalhar sem travar.",
      tech: "Terapia manual, descompressão vertebral, mobilidade de quadril/coluna e estabilização profunda.",
      tip: "Venha com camiseta leve e calça confortável; se tiver ressonância ou raio-x recente, pode trazer.",
      wa: "Olá! Estou com desconforto na coluna/pescoço e gostaria de agendar uma avaliação na Desporfisio.",
    },
    ombro: {
      tag: "Articulação & Tendões",
      title: "Reabilitação de Ombro, Braço & Tendinites",
      desc: "Muito comum em quem pratica esportes de raquete, musculação ou movimentos repetitivos. Restauramos a amplitude do braço sem dor e fortalecemos o manguito rotador com segurança.",
      tech: "Mobilização escapular, liberação miofascial, eletroterapia analgésica e fortalecimento progressivo.",
      tip: "Prefira regata ou camiseta de manga curta para facilitar a avaliação visual do ombro.",
      wa: "Olá! Estou com dor no ombro/braço e gostaria de agendar uma avaliação na Desporfisio.",
    },
    joelho: {
      tag: "Reabilitação Funcional",
      title: "Fisioterapia Ortopédica de Joelho, Quadril & Pós-Op",
      desc: "Acompanhamento seguro desde o pós-operatório inicial até a recuperação completa para subir escadas, caminhar firme e voltar às suas atividades sem receio de falseio.",
      tech: "Ganho gradual de amplitude, crioterapia, ativação muscular guiada e treino de equilíbrio.",
      tip: "Use shorts ou calça fácil de dobrar até acima do joelho e traga o relatório cirúrgico, se houver.",
      wa: "Olá! Preciso de fisioterapia para joelho/quadril ou pós-operatório na Desporfisio.",
    },
    esporte: {
      tag: "Performance & Retorno",
      title: "Fisioterapia Esportiva & Pliometria",
      desc: "Mais do que tirar a dor, preparamos tendões e músculos para suportar impacto, velocidade e mudança de direção — evitando que a lesão volte assim que você retomar os treinos.",
      tech: "Avaliação de gesto esportivo, pliometria, fortalecimento específico e recovery muscular.",
      tip: "Venha com roupa de treino e o tênis que você costuma usar no seu esporte.",
      wa: "Olá! Tive uma lesão no esporte e quero agendar Fisioterapia Esportiva na Desporfisio.",
    },
    tensao: {
      tag: "Alívio & Bem-Estar",
      title: "Liberação Miofascial & Terapias Manuais",
      desc: "Ideal quando o corpo acumula nós musculares, rigidez nos ombros ou cansaço físico intenso. Soltamos a musculatura tensionada para você sair mais leve já na primeira sessão.",
      tech: "Liberação manual direcionada, ventosa/técnicas complementares, alongamento assistido e mobilidade.",
      tip: "Não precisa estar lesionado: a sessão funciona tanto para alívio rápido quanto para manutenção mensal.",
      wa: "Olá! Gostaria de agendar Liberação Miofascial na Clínica Desporfisio.",
    },
    prevencao: {
      tag: "Longevidade & Pilates",
      title: "Pilates Clínico & Fisioterapia Preventiva",
      desc: "Perfeito para quem quer envelhecer com autonomia, melhorar a postura no home office ou manter o corpo forte e flexível antes de qualquer dor aparecer.",
      tech: "Pilates em aparelhos (Reformer e Cadillac), equilíbrio, respiração e fortalecimento global.",
      tip: "Roupas confortáveis e meias antiderrapantes (ou pés descalços) são ideais para o estúdio de Pilates.",
      wa: "Olá! Tenho interesse em Pilates Clínico / Fisioterapia Preventiva na Desporfisio.",
    },
  };

  const triageChips = document.querySelectorAll(".triage-chip");
  const triageTag = document.getElementById("triage-rec-tag");
  const triageTitle = document.getElementById("triage-title");
  const triageDesc = document.getElementById("triage-desc");
  const triageTech = document.getElementById("triage-tech");
  const triageTip = document.getElementById("triage-tip");
  const triageCta = document.getElementById("triage-cta");

  triageChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.dataset.triage;
      const d = TRIAGE_DATA[key];
      if (!d) return;

      triageChips.forEach((c) => c.classList.toggle("is-active", c === chip));
      triageTag.textContent = d.tag;
      triageTitle.textContent = d.title;
      triageDesc.textContent = d.desc;
      triageTech.textContent = d.tech;
      triageTip.textContent = d.tip;
      triageCta.href = `https://wa.me/5561982801057?text=${encodeURIComponent(d.wa)}`;
    });
  });

  /* ------------------------------------------------------------------------
     8. MOBILE NAV DRAWER
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById("nav-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", () => {
      const open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      navToggle.setAttribute("aria-expanded", String(open));
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.hidden = true;
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. MASTER 60FPS ANIMATION LOOP (Smooth color lerp, parallax, scroll kinematics)
     ------------------------------------------------------------------------ */
  function tick(now) {
    const t = (now || performance.now()) * 0.001;

    // 1. Smoothly interpolate full-page background RGB
    currentRgb[0] = lerp(currentRgb[0], targetRgb[0], 0.14);
    currentRgb[1] = lerp(currentRgb[1], targetRgb[1], 0.14);
    currentRgb[2] = lerp(currentRgb[2], targetRgb[2], 0.14);

    rootEl.style.setProperty("--bg-r", currentRgb[0].toFixed(1));
    rootEl.style.setProperty("--bg-g", currentRgb[1].toFixed(1));
    rootEl.style.setProperty("--bg-b", currentRgb[2].toFixed(1));

    // 2. Global scroll progress
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollProgress = clamp(window.scrollY / maxScroll, 0, 1);

    // 3. Universal pointer / touch depth parallax + gentle zero-gravity float + 1/4 wall shadows
    if (!hasMouseMoved) {
      // Smooth continuous ambient sway before cursor interaction & on touchscreens
      smoothMouseX = lerp(smoothMouseX, Math.sin(t * 0.55 + scrollProgress * Math.PI * 2.5) * 0.16, 0.06);
      smoothMouseY = lerp(smoothMouseY, Math.cos(t * 0.45) * 0.12 + (scrollProgress - 0.5) * 0.18, 0.06);
    } else {
      smoothMouseX = lerp(smoothMouseX, mouseX, 0.085);
      smoothMouseY = lerp(smoothMouseY, mouseY, 0.085);
    }

    parallaxLayers.forEach((el) => {
      const d = parseFloat(el.dataset.depth || "0.2");
      const phase = parseFloat(el.dataset.phase || "0");
      const baseRot = parseFloat(el.dataset.rot || "0");
      const isProp = el.classList.contains("p-prop");

      // Subtle living zero-gravity drift so bands & balls gently float even when cursor rests
      const floatX = isProp ? Math.sin(t * 0.72 + phase) * d * 9 : 0;
      const floatY = isProp ? Math.cos(t * 0.62 + phase * 1.3) * d * 11 : 0;
      const microRot = isProp ? baseRot + Math.sin(t * 0.5 + phase) * 2.2 : baseRot;

      const tx = smoothMouseX * d * 68 + floatX;
      const ty = smoothMouseY * d * 68 + floatY;
      el.style.transform = microRot !== 0
        ? `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${microRot.toFixed(2)}deg)`
        : `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
    });

    // Hero centerpiece & its distant wall shadow (1/4 displacement!)
    if (heroObjWrap && heroWallShadow) {
      const idleY = Math.sin(t * 1.15) * 4.5;
      const objX = smoothMouseX * 28;
      const objY = smoothMouseY * 22 + idleY;
      heroObjWrap.style.transform = `translate3d(${objX.toFixed(2)}px, ${objY.toFixed(2)}px, 0)`;
      heroWallShadow.style.transform = `translate3d(${(24 + objX * 0.25).toFixed(2)}px, ${(34 + objY * 0.25).toFixed(2)}px, 0)`;
    }

    // Specialty card wall shadows (1/4 parallax)
    cardWallShadows.forEach((sh) => {
      sh.style.transform = `translate3d(${(20 + smoothMouseX * 14).toFixed(2)}px, ${(28 + smoothMouseY * 14).toFixed(2)}px, 0)`;
    });

    if (stageGlowA) {
      stageGlowA.style.transform = `translate3d(${(smoothMouseX * -45).toFixed(1)}px, ${(smoothMouseY * -35).toFixed(1)}px, 0)`;
    }

    // Hero centerpiece gracefully travels down and fades BEFORE Section 2 canvas enters
    // (Strict SKILL.md §45 rule: never leave static hero image behind the scroll sequence!)
    if (heroStage && heroSection) {
      const heroExit = clamp(window.scrollY / (window.innerHeight * 0.72), 0, 1);
      const travelY = heroExit * 130;
      const travelScale = 1 - heroExit * 0.14;
      const travelOpacity = clamp(1 - heroExit * 1.25, 0, 1);
      heroStage.style.transform = `translate3d(0, ${travelY.toFixed(1)}px, 0) scale(${travelScale.toFixed(3)})`;
      heroStage.style.opacity = travelOpacity.toFixed(3);
    }

    // 4. Articulated floating physiotherapy companion icon
    renderCompanionIcon(scrollProgress);

    requestAnimationFrame(tick);
  }

  function onScroll() {
    computeScrollColorTarget();
    updateSequenceOnScroll();
    updateFooterGel();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  // Initial sync
  onScroll();
  requestAnimationFrame(tick);
})();
