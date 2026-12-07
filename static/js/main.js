(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const canvas = $("#lienzo");
  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =====================================================
     CANVAS: estrellas, árbol, luces y nieve
     ===================================================== */
  const COLORES = ["#ff4d4d", "#ffd24d", "#4dd2ff", "#7dff6b", "#ff8cf0"];
  const MODOS_LUCES = ["alternadas", "titilan", "ola", "fijas"];
  let modoLuces = 0;

  let W, H, cx, treeH, baseY, treeTop;
  let estrellas = [], nieve = [], pisos = [], focosArbol = [], focosCable = [];
  const sprites = COLORES.map(crearSprite);

  // Sprite de un foco con brillo (se dibuja una vez y se reutiliza con drawImage)
  function crearSprite(color) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.2, color);
    grad.addColorStop(0.45, color + "88");
    grad.addColorStop(1, color + "00");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return c;
  }

  function copo(inicio) {
    return {
      x: Math.random() * W,
      y: inicio ? Math.random() * H : -6,
      r: Math.random() * 2.4 + 0.8,
      vy: Math.random() * 35 + 20,
      sw: Math.random() * 18 + 6,
      ph: Math.random() * 6.28,
    };
  }

  function construirEscena() {
    const ancho = W >= 900;
    cx = ancho ? W * 0.74 : W * 0.5;
    treeH = Math.min(H * (ancho ? 0.78 : 0.5), 560);
    baseY = H - H * 0.07;
    treeTop = baseY - treeH;

    estrellas = Array.from({ length: Math.round((W * H) / 9000) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H * 0.7,
      r: Math.random() * 1.4 + 0.3,
      p: Math.random() * 6.28,
    }));

    const nCopos = reduce ? 40 : Math.min(160, Math.round(W / 8));
    nieve = Array.from({ length: nCopos }, () => copo(true));

    // Pisos del árbol (cuatro triángulos)
    pisos = [];
    for (let i = 0; i < 4; i++) {
      pisos.push({
        top: treeTop + treeH * (i * 0.2),
        bottom: treeTop + treeH * (0.38 + i * 0.2),
        half: treeH * (0.17 + i * 0.06),
      });
    }

    // Focos del árbol: puntos al azar dentro de cada triángulo
    focosArbol = [];
    pisos.forEach((p, i) => {
      const n = 9 + i * 3;
      for (let k = 0; k < n; k++) {
        const t = Math.random();
        focosArbol.push({
          x: cx + (Math.random() * 2 - 1) * p.half * t * 0.85,
          y: p.top + t * (p.bottom - p.top),
        });
      }
    });
    focosArbol.sort((a, b) => a.y - b.y || a.x - b.x);
    focosArbol.forEach((f, i) => (f.c = i % COLORES.length));

    // Cable de luces en la parte de arriba (festones)
    focosCable = [];
    const tramos = Math.max(3, Math.round(W / 260));
    const anchoTramo = W / tramos;
    for (let x = 10, i = 0; x < W; x += 34, i++) {
      const local = (x % anchoTramo) / anchoTramo;
      focosCable.push({ x, y: 14 + Math.sin(local * Math.PI) * 22, c: i % COLORES.length });
    }
  }

  function redimensionar() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    construirEscena();
  }

  function brillo(i, t) {
    switch (MODOS_LUCES[modoLuces]) {
      case "alternadas": return 0.5 + 0.5 * Math.sin(t / 300 + (i % 2) * Math.PI);
      case "titilan": return 0.5 + 0.5 * Math.sin(t / (400 + ((i * 37) % 500)) + i);
      case "ola": return 0.5 + 0.5 * Math.sin(t / 250 - i * 0.5);
      default: return 1;
    }
  }

  function dibujarEstrellas(t) {
    ctx.fillStyle = "#fff";
    for (const e of estrellas) {
      ctx.globalAlpha = reduce ? 0.7 : 0.45 + 0.45 * Math.sin(t / 700 + e.p);
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function dibujarArbol() {
    // Tronco
    ctx.fillStyle = "#4a2f1d";
    const tw = treeH * 0.07;
    ctx.fillRect(cx - tw / 2, treeTop + treeH * 0.93, tw, baseY - (treeTop + treeH * 0.93) + 20);

    // Pisos
    pisos.forEach((p, i) => {
      ctx.beginPath();
      ctx.moveTo(cx, p.top);
      ctx.lineTo(cx + p.half, p.bottom);
      ctx.lineTo(cx - p.half, p.bottom);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? "#14513b" : "#0f3d2e";
      ctx.fill();
      ctx.strokeStyle = "rgba(234, 243, 255, 0.35)"; // nieve en el borde
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }

  function dibujarEstrellaCima(t) {
    const R = treeH * 0.055, r = R * 0.45, y = treeTop - 2;
    // brillo
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t / 500);
    ctx.drawImage(sprites[1], cx - R * 2.2, y - R * 2.2, R * 4.4, R * 4.4);
    ctx.globalAlpha = 1;
    // estrella de 5 puntas
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 ? r : R;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(cx + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = "#ffd36e";
    ctx.fill();
  }

  function dibujarSuelo() {
    const g = ctx.createLinearGradient(0, baseY - 30, 0, H);
    g.addColorStop(0, "#f4f9ff");
    g.addColorStop(1, "#b9cde8");
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, baseY);
    ctx.quadraticCurveTo(W * 0.25, baseY - 30, W * 0.5, baseY - 8);
    ctx.quadraticCurveTo(W * 0.78, baseY + 14, W, baseY - 18);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
  }

  function dibujarFocos(lista, t, tam) {
    lista.forEach((f, i) => {
      const b = brillo(i, t);
      ctx.globalAlpha = 0.25 + 0.75 * b;
      ctx.drawImage(sprites[f.c], f.x - tam / 2, f.y - tam / 2, tam, tam);
    });
    ctx.globalAlpha = 1;
  }

  function dibujarCable() {
    ctx.beginPath();
    const tramos = Math.max(3, Math.round(W / 260));
    const anchoTramo = W / tramos;
    for (let x = 0; x <= W; x += 4) {
      const local = (x % anchoTramo) / anchoTramo;
      const y = 14 + Math.sin(local * Math.PI) * 22;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#1a1a24";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function dibujarNieve(dt, t) {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (const c of nieve) {
      if (!reduce) {
        c.y += c.vy * dt;
        c.x += Math.sin(t / 1000 + c.ph) * c.sw * dt;
      }
      if (c.y > H + 6) Object.assign(c, copo(false));
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let anterior = 0;
  function cuadro(t) {
    const dt = Math.min((t - anterior) / 1000, 0.05);
    anterior = t;
    ctx.clearRect(0, 0, W, H);
    dibujarEstrellas(t);
    dibujarArbol();
    dibujarSuelo();
    dibujarFocos(focosArbol, t, 30);
    dibujarEstrellaCima(t);
    dibujarCable();
    dibujarFocos(focosCable, t, 34);
    dibujarNieve(dt, t);
    requestAnimationFrame(cuadro);
  }

  window.addEventListener("resize", redimensionar);
  redimensionar();
  requestAnimationFrame(cuadro);

  /* =====================================================
     MÚSICA: Jingle Bells sintetizada con Web Audio
     (sin archivos de audio, funciona sin conexión)
     ===================================================== */
  const NOTAS = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0 };
  const MELODIA = [
    ["E4", 1], ["E4", 1], ["E4", 2],
    ["E4", 1], ["E4", 1], ["E4", 2],
    ["E4", 1], ["G4", 1], ["C4", 1.5], ["D4", 0.5], ["E4", 4],
    ["F4", 1], ["F4", 1], ["F4", 1.5], ["F4", 0.5],
    ["F4", 1], ["E4", 1], ["E4", 1], ["E4", 0.5], ["E4", 0.5],
    ["E4", 1], ["D4", 1], ["D4", 1], ["E4", 1], ["D4", 2], ["G4", 2],
    ["E4", 1], ["E4", 1], ["E4", 2],
    ["E4", 1], ["E4", 1], ["E4", 2],
    ["E4", 1], ["G4", 1], ["C4", 1.5], ["D4", 0.5], ["E4", 4],
    ["F4", 1], ["F4", 1], ["F4", 1.5], ["F4", 0.5],
    ["F4", 1], ["E4", 1], ["E4", 1], ["E4", 0.5], ["E4", 0.5],
    ["G4", 1], ["G4", 1], ["F4", 1], ["D4", 1], ["C4", 4],
  ];
  const PULSO = 0.34; // segundos por tiempo

  let ac = null, maestro = null, temporizador = null, musicaOn = true;

  function tocarNota(freq, t, dur) {
    // tono de campanita: fundamental + dos armónicos
    [[1, 0.35], [2, 0.12], [3, 0.05]].forEach(([mult, vol]) => {
      const o = ac.createOscillator();
      const e = ac.createGain();
      o.type = "sine";
      o.frequency.value = freq * mult;
      e.gain.setValueAtTime(0, t);
      e.gain.linearRampToValueAtTime(vol, t + 0.01);
      e.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.5);
      o.connect(e);
      e.connect(maestro);
      o.start(t);
      o.stop(t + dur * 1.5 + 0.05);
    });
  }

  function vuelta() {
    if (!musicaOn || !ac) return;
    let t = ac.currentTime + 0.1;
    for (const [n, b] of MELODIA) {
      tocarNota(NOTAS[n], t, b * PULSO);
      t += b * PULSO;
    }
    temporizador = setTimeout(vuelta, (t - ac.currentTime + 0.8) * 1000);
  }

  function iniciarMusica() {
    if (!musicaOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
      maestro = ac.createGain();
      maestro.gain.value = 0.5;
      maestro.connect(ac.destination);
      clearTimeout(temporizador);
      vuelta();
    } catch (e) {
      console.warn("Audio no disponible", e);
    }
  }

  function detenerMusica() {
    clearTimeout(temporizador);
    if (maestro) {
      maestro.disconnect();
      maestro = null;
    }
  }

  /* =====================================================
     INTERFAZ
     ===================================================== */
  const MAX = { para: 40, de: 40, frase: 160 };
  let escribiendo = null;

  const datos = { para: "", de: "", frase: "" };

  function mostrarAviso(texto) {
    const a = $("#aviso");
    a.textContent = texto;
    a.classList.add("visible");
    setTimeout(() => a.classList.remove("visible"), 2600);
  }

  function leerURL() {
    const p = new URLSearchParams(location.search);
    return {
      para: (p.get("para") || "").slice(0, MAX.para),
      de: (p.get("de") || "").slice(0, MAX.de),
      frase: (p.get("msg") || "").slice(0, MAX.frase),
    };
  }

  function mostrarFormulario() {
    document.body.dataset.vista = "inicio";
    $("#tarjeta").hidden = true;
    $("#inicio").hidden = false;
    $("#formulario").hidden = false;
    $("#abrir").hidden = true;
    $("#titulo").textContent = "Una tarjeta con luces para alguien especial";
    $("#sub").textContent =
      "Escribe una frase para tu familia o para quien tú quieras. Se abre con nieve, luces y música.";
  }

  function mostrarRecibida() {
    // Quien recibe el enlace solo ve el botón (el audio necesita un toque)
    $("#formulario").hidden = true;
    $("#abrir").hidden = false;
    $("#titulo").textContent = datos.de
      ? `${datos.de} te envió una tarjeta`
      : "Alguien te envió una tarjeta";
    $("#sub").textContent = "Súbele al volumen y ábrela.";
  }

  function escribirFrase(texto) {
    clearInterval(escribiendo);
    const out = $("#outFrase");
    if (reduce) {
      out.textContent = texto;
      return;
    }
    out.textContent = "";
    let i = 0;
    escribiendo = setInterval(() => {
      out.textContent = texto.slice(0, ++i);
      if (i >= texto.length) clearInterval(escribiendo);
    }, 45);
  }

  function abrirTarjeta() {
    document.body.dataset.vista = "tarjeta";
    $("#inicio").hidden = true;
    $("#tarjeta").hidden = false;
    $("#outPara").textContent = datos.para ? `Para ${datos.para}` : "";
    $("#outDe").textContent = datos.de ? `Con cariño, ${datos.de}` : "";
    escribirFrase(datos.frase);
    iniciarMusica(); // se llama desde un clic, así el navegador lo permite
    $("#btnMusica").textContent = musicaOn ? "Música: sí" : "Música: no";
  }

  // Formulario
  const txt = $("#frase");
  txt.addEventListener("input", () => {
    $("#contador").textContent = `${txt.value.length}/${MAX.frase}`;
  });

  $("#formulario").addEventListener("submit", (e) => {
    e.preventDefault();
    datos.para = $("#para").value.trim().slice(0, MAX.para);
    datos.de = $("#de").value.trim().slice(0, MAX.de);
    datos.frase = txt.value.trim().slice(0, MAX.frase);
    if (!datos.frase) return;
    abrirTarjeta();
  });

  $("#abrir").addEventListener("click", abrirTarjeta);

  // Ideas de frases (vienen de Flask: /api/frases)
  fetch("/api/frases")
    .then((r) => r.json())
    .then((lista) => {
      const cont = $("#chips");
      lista.slice(0, 4).forEach((f) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = f.length > 38 ? f.slice(0, 36) + "…" : f;
        b.title = f;
        b.addEventListener("click", () => {
          txt.value = f.slice(0, MAX.frase);
          txt.dispatchEvent(new Event("input"));
          txt.focus();
        });
        cont.appendChild(b);
      });
    })
    .catch(() => {});

  // Barra de opciones
  $("#btnMusica").addEventListener("click", () => {
    musicaOn = !musicaOn;
    $("#btnMusica").textContent = musicaOn ? "Música: sí" : "Música: no";
    musicaOn ? iniciarMusica() : detenerMusica();
  });

  $("#btnLuces").addEventListener("click", () => {
    modoLuces = (modoLuces + 1) % MODOS_LUCES.length;
    $("#btnLuces").textContent = `Luces: ${MODOS_LUCES[modoLuces]}`;
  });

  $("#btnCopiar").addEventListener("click", async () => {
    const p = new URLSearchParams({ para: datos.para, de: datos.de, msg: datos.frase });
    const enlace = `${location.origin}${location.pathname}?${p.toString()}`;
    try {
      await navigator.clipboard.writeText(enlace);
      mostrarAviso("Enlace copiado. Pégalo en WhatsApp.");
    } catch {
      mostrarAviso(enlace);
    }
  });

  $("#btnNueva").addEventListener("click", () => {
    clearInterval(escribiendo);
    history.replaceState(null, "", location.pathname);
    $("#formulario").reset();
    $("#contador").textContent = `0/${MAX.frase}`;
    mostrarFormulario();
  });

  // Si llega con un enlace compartido, mostrar la pantalla de recibir
  const url = leerURL();
  if (url.frase) {
    Object.assign(datos, url);
    mostrarRecibida();
  }
})();
