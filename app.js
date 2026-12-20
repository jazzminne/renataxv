(() => {
  "use strict";
  const E = window.EVENTO;
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
  const html = document.documentElement;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  // Animaciones solo si GSAP cargó y el teléfono no pide movimiento reducido
  const animar = html.classList.contains("anim") && !!window.gsap && !!window.ScrollTrigger;
  if (!animar) html.classList.remove("anim");
  if (animar) gsap.registerPlugin(ScrollTrigger);
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  // ---------- ¿Quién abrió la invitación? ----------
  const codigo = new URLSearchParams(location.search).get("i") || E.invitadoInicial;
  const invitado = E.invitados.find((g) => g.codigo === codigo) || null;
  const varios = invitado ? invitado.lugares > 1 : false;

  // ---------- Utilidades ----------
  const n1 = E.nombre;
  const inicio = new Date(E.inicio);
  const fin = new Date(E.fin);
  const dd = (n) => String(n).padStart(2, "0");
  const zona = (() => {
    const m = /([+-])(\d{2}):00$/.exec(E.inicio);
    if (!m) return undefined;
    const h = Number(m[2]) * (m[1] === "-" ? 1 : -1);
    return `Etc/GMT${h >= 0 ? "+" : ""}${h}`;
  })();
  const partes = new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: zona })
    .formatToParts(inicio).reduce((o, p) => ((o[p.type] = p.value), o), {});
  const fechaPuntos = `${partes.day} · ${partes.month} · ${partes.year}`;
  const fechaCorta = `${partes.day}.${partes.month}.${partes.year}`;
  const texto = (id, t) => { const el = $(id); if (el) el.textContent = t; return el; };
  const crear = (tag, clase, contenido) => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (contenido != null) el.textContent = contenido;
    return el;
  };

  // ---------- Fotos ----------
  const esUnsplash = (id) => id.startsWith("photo-");
  const urlFoto = (id, w) => (esUnsplash(id) ? `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=72` : id);
  function ponerFoto(img, id, cargarYa = false) {
    if (!id) return;
    if (esUnsplash(id)) {
      img.srcset = [480, 800, 1200].map((w) => `${urlFoto(id, w)} ${w}w`).join(", ");
      img.sizes = img.dataset.ancho || "100vw";
    }
    img.src = urlFoto(id, 1200);
    img.decoding = "async";
    if (!cargarYa) img.loading = "lazy";
  }

  // =========================================================
  //  TEXTOS
  // =========================================================
  document.title = `XV años de ${n1} · ${fechaCorta}`;
  texto("sobre-para", invitado ? invitado.nombre : "ti");

  texto("portada-pre", E.portadaPre);
  $("portada-nombre").append(crear("span", null, E.portadaTitulo), crear("span", null, n1));
  const parte = (o) => new Intl.DateTimeFormat("es-MX", { ...o, timeZone: zona }).format(inicio);
  const hora12 = parte({ hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s?a\.\s?m\./, " AM").replace(/\s?p\.\s?m\./, " PM");
  const diaSem = parte({ weekday: "long" }), mesLargo = parte({ month: "long" }), may = (t) => t[0].toUpperCase() + t.slice(1);
  texto("fecha-dia", may(diaSem)); texto("fecha-hora", hora12); texto("fecha-num", partes.day);
  texto("fecha-mes", `${may(mesLargo)} ${partes.year}`);
  texto("mano-fecha", `${may(diaSem).slice(0, 3)} ${Number(partes.day)} de ${mesLargo}`); texto("mano-hora", hora12);
  ponerFoto($("foto"), E.fotos.portada, true);
  $("foto").alt = `${n1} con su vestido de quinceañera`;
  (E.familia || []).forEach((f) => {
    const d = crear("div");
    d.append(crear("p", "rotulo", f.titulo), crear("p", null, f.nombres));
    $("familia").append(d);
  });
  if (invitado) {
    texto("portada-para", `Para ${invitado.nombre}`).hidden = false;
    texto("portada-lugares", invitado.lugares === 1
      ? "Hemos reservado 1 lugar en tu honor."
      : `Hemos reservado ${invitado.lugares} lugares en su honor.`).hidden = false;
  }

  texto("carta-titulo", E.carta.titulo);
  texto("carta-texto", E.carta.texto);

  // Calendario: la semana de la fiesta, con una flor en el día de la fiesta
  (() => {
    const y = Number(partes.year), m = Number(partes.month), d = Number(partes.day);
    const base = new Date(Date.UTC(y, m - 1, d));
    const lunes = (base.getUTCDay() + 6) % 7;
    const mes = new Intl.DateTimeFormat("es-MX", { month: "long", timeZone: "UTC" }).format(base);
    texto("cal-mes", `${mes} · ${y}`);
    const nombres = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
    const cont = $("cal-dias");
    for (let i = 0; i < 7; i++) {
      const dia = new Date(Date.UTC(y, m - 1, d - lunes + i));
      const el = crear("div", "dia");
      el.append(crear("small", null, nombres[i]), crear("b", null, dia.getUTCDate()));
      if (i === lunes) {
        el.classList.add("dia-fiesta");
        el.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 54 54" aria-hidden="true"><path id="aro-dia" pathLength="1" stroke-dasharray="1" d="M31 4C13 1 3 14 4 28s14 23 27 21 21-15 18-27S34 3 24 6"/></svg>');
        const f = crear("img");
        f.src = "botanica/rosada.webp"; f.alt = ""; f.id = "cal-flor";
        el.append(f);
      }
      cont.append(el);
    }
  })();

  texto("lugar-nombre", E.lugar.nombre);
  texto("lugar-dir", E.lugar.direccion);
  texto("lugar-cuando", `${E.fechaTexto} · ${E.horaTexto}`);
  $("btn-mapa").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(E.lugar.mapa || `${E.lugar.nombre}, ${E.lugar.direccion}`)}`;
  $("mano-mapa").href = $("btn-mapa").href;
  const utc = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  $("btn-cal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE"
    + `&text=${encodeURIComponent(`XV años de ${n1}`)}`
    + `&dates=${utc(inicio)}/${utc(fin)}`
    + `&location=${encodeURIComponent(`${E.lugar.nombre}, ${E.lugar.direccion}`)}`
    + `&details=${encodeURIComponent(location.href)}`;

  // Programa
  const lista = $("programa-lista");
  const FLORES_PROGRAMA = ["rosada", "crema", "roja", "durazno"];
  (E.programa || []).forEach((p, i) => {
    const li = crear("li", "sube");
    const f = crear("img");
    f.src = `botanica/${FLORES_PROGRAMA[i % 4]}.webp`; f.alt = ""; f.loading = "lazy";
    li.append(f, crear("span", "hora", p.hora), crear("h3", null, p.titulo));
    if (p.texto) li.append(crear("p", null, p.texto));
    lista.append(li);
  });
  if (!lista.children.length) $("programa").hidden = true;

  // Vestimenta
  if (E.vestimenta) {
    texto("vest-tipo", E.vestimenta.tipo || "");
    texto("vest-texto", E.vestimenta.texto || "");
    (E.vestimenta.colores || []).forEach((c) => {
      const s = crear("span");
      s.style.background = c;
      $("vest-colores").append(s);
    });
  } else $("vestimenta").hidden = true;

  // Galería
  E.fotos.galeria.forEach((id, i) => {
    const f = crear("figure");
    const img = crear("img", "foto");
    img.alt = `Fotografía ${i + 1} de ${n1}`;
    img.dataset.ancho = "(min-width: 640px) 500px, 90vw";
    ponerFoto(img, id);
    if (!i) ["g1", "g2"].forEach((k) => { const r = crear("span", `ramito ${k}`); r.append(Object.assign(crear("img"), { src: "botanica/ramito.webp", alt: "" })); f.append(r); });
    f.append(img);
    $("galeria-grid").append(f);
  });

  // Mesa de regalos
  (() => {
    const R = E.regalos;
    const mesas = (R && R.mesas) || [];
    if (!R || (!mesas.length && !R.sobres)) { $("regalos").hidden = true; return; }
    texto("regalos-texto", R.texto || "");
    const grid = $("regalos-grid");
    mesas.forEach((m) => {
      const t = crear("article", "regalo sube");
      t.append(crear("p", "regalo-tipo", "Mesa de regalos"), crear("h3", "regalo-tienda", m.tienda));
      if (m.numero) {
        const num = crear("p", "regalo-num", "Número de evento");
        num.append(crear("b", null, m.numero));
        t.append(num);
      }
      if (m.url) {
        const a = crear("a", "btn btn-lleno", "Ver mesa de regalos");
        a.href = m.url; a.target = "_blank"; a.rel = "noopener";
        t.append(a);
      }
      if (m.numero) {
        const copiar = crear("button", "enlace", "Copiar número");
        copiar.type = "button";
        copiar.addEventListener("click", async () => {
          try { await navigator.clipboard.writeText(m.numero); }
          catch {
            const ta = crear("textarea"); ta.value = m.numero; document.body.append(ta); ta.select();
            document.execCommand("copy"); ta.remove();
          }
          copiar.textContent = "Número copiado";
          setTimeout(() => { copiar.textContent = "Copiar número"; }, 2200);
        });
        t.append(crear("br"), copiar);
      }
      grid.append(t);
    });
    if (R.sobres) {
      const t = crear("article", "regalo sube");
      t.insertAdjacentHTML("beforeend", '<svg class="regalo-sobre-icono" viewBox="0 0 48 34" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><rect x=".5" y=".5" width="47" height="33"/><path d="M.5.5 24 19 47.5.5"/></svg>');
      t.append(crear("p", "regalo-tipo", "El día de la fiesta"), crear("h3", "regalo-tienda", "Lluvia de sobres"), crear("p", "regalo-sobre-texto", R.sobres));
      grid.append(t);
    }
  })();

  texto("cierre-frase", E.despedida);
  texto("cierre-nombres", n1);
  texto("cierre-fecha", fechaPuntos);

  // ---------- Cuenta regresiva ----------
  function ficha(id, valor) {
    const f = $(id), v = String(valor);
    if (f.dataset.valor === v) return;
    const primera = f.dataset.valor == null;
    f.dataset.valor = v;
    const s = crear("span", null, v);
    f.replaceChildren(s);
    if (animar && !primera) gsap.from(s, { yPercent: 70, opacity: 0, duration: 0.35, ease: "power2.out" });
  }
  function tic() {
    let s = Math.max(0, Math.floor((inicio - Date.now()) / 1000));
    ficha("c-dias", Math.floor(s / 86400));
    ficha("c-horas", dd(Math.floor((s %= 86400) / 3600)));
    ficha("c-min", dd(Math.floor((s %= 3600) / 60)));
    ficha("c-seg", dd(s % 60));
  }
  tic();
  setInterval(tic, 1000);

  // =========================================================
  //  APERTURA: las puertas se abren y el invitado entra
  // =========================================================
  const flor = (n) => { const i = crear("img"); i.src = `botanica/${n}.webp`; i.alt = ""; return i; };
  function lluvia(cont, cuantos) {
    const p = crear("div", "petalos");
    p.setAttribute("aria-hidden", "true");
    for (let i = 0; i < cuantos; i++) {
      const f = flor(i % 2 ? "petalo2" : "petalo1");
      f.style.cssText = `--x:${(i * 37 + 8) % 96}%;--w:${10 + (i * 5) % 9}px;--t:${10 + (i * 3) % 7}s;--d:${(-i * 2.3).toFixed(1)}s;--v:${i % 3 ? 46 : -40}px`;
      p.append(f);
    }
    cont.append(p);
  }

  const intro = $("intro");
  const desbloquear = () => document.body.classList.remove("bloqueado");
  let abierto = false;
  if (animar) {
    gsap.set("#portada-pre, #fecha, #portada-boton", { opacity: 0, y: 12 });
    gsap.set("#portada-nombre span", { clipPath: "inset(-10% 100% -10% 0%)" });
    gsap.set("#foto", { clipPath: "circle(0% at 50% 50%)" });
    gsap.set(".retrato .ramito img", { scale: 0, rotation: -50 });
    gsap.ticker.lagSmoothing(0);   // si el teléfono es lento, salta cuadros pero no se alarga
    gsap.from(".ramos img", { scale: 0.7, opacity: 0, duration: 1.4, ease: "power3.out", stagger: 0.1 });
    gsap.from("#tarjeta", { y: -14, opacity: 0, duration: 0.8, delay: 0.7, ease: "power2.out" });
  }

  const listas = Promise.all([$("foto"), $("muros"), ...document.querySelectorAll(".hoja img, .marco img")].map((i) => i.decode().catch(() => {})));
  async function abrir() {
    if (abierto) return;
    abierto = true;
    scrollTo(0, 0);
    if (!animar) { intro.hidden = true; desbloquear(); return; }
    await Promise.race([listas, espera(1500)]);
    gsap.killTweensOf(".ramos img, #tarjeta");
    const W = innerWidth, H = innerHeight, v = document.querySelector(".vano").getBoundingClientRect();
    const zoom = Math.max(W / (v.width * 0.86), H / (v.height * 0.7)) * 1.12;   // hasta que el arco salga de la pantalla
    const lado = { "esq-izq": [-1, -1], "esq-der": [1, -1], "mata-izq": [-1, 1], "mata-der": [1, 1] };
    const tl = gsap.timeline();
    tl.to("#tarjeta", { y: -22, opacity: 0, duration: 0.45, ease: "power2.in" }, 0)
      .to("#luz", { opacity: 1, duration: 0.5 }, 0.3)
      // primero cede el cerrojo, luego giran las hojas
      .to("#hoja-izq", { rotationY: 3, duration: 0.35, ease: "power2.out" }, 0.3)
      .to("#hoja-der", { rotationY: -3, duration: 0.35, ease: "power2.out" }, 0.34)
      .to("#hoja-izq", { rotationY: 84, duration: 2.1, ease: "power2.inOut" }, 0.65)
      .to("#hoja-der", { rotationY: -84, duration: 2.1, ease: "power2.inOut" }, 0.73)
      .to(".hoja i", { opacity: 1, duration: 1.9, ease: "power1.in" }, 0.7)
      .to("#luz", { opacity: 0, duration: 1.2, ease: "power1.inOut" }, 1.5)
      .to("#casa", { scale: zoom, duration: 2.1, ease: "power2.inOut" }, 1.6)
      .to("#casa", { opacity: 0, duration: 0.55, ease: "power1.in" }, 3.0);
    document.querySelectorAll(".ramos img").forEach((f) => {
      const [x, y] = lado[f.className];
      tl.to(f, { x: x * f.offsetWidth * 1.3, y: y * f.offsetHeight * 0.8, scale: 1.7, opacity: 1, duration: 1.7, ease: "power2.in" }, 1.5);
    });
    // al cruzar, las flores de adentro se acomodan en las esquinas
    tl.fromTo(".marco img", { scale: 0.5 }, { scale: 1.02, duration: 2.2, ease: "power2.out", stagger: 0.05, clearProps: "transform" }, 1.75);
    tl.to("#foto", { clipPath: "circle(50% at 50% 50%)", duration: 1.2, ease: "power2.out" }, 2.1)
      .to(".retrato .ramito img", { scale: 1, rotation: 0, duration: 1.3, ease: "back.out(1.2)", stagger: 0.12 }, 2.6)
      .to("#portada-pre", { opacity: 1, y: 0, duration: 0.8 }, 2.9)
      .to("#portada-nombre span", { clipPath: "inset(-10% 0% -10% 0%)", duration: 1.1, ease: "power1.inOut", stagger: 0.35 }, 3.0)
      .to("#fecha, #portada-boton", { opacity: 1, y: 0, duration: 0.8, stagger: 0.15 }, 3.7)
      .add(() => { intro.style.display = "none"; desbloquear(); lluvia($("portada"), 10); }, 3.6)
      .add(() => { gsap.set("#foto", { clearProps: "clipPath" }); $("marco").classList.add("mece"); entradaPagina(); }, 4.4);
    if (localStorage.getItem(`visto:${E.id}`)) tl.timeScale(1.4);   // quien regresa llega más rápido
    localStorage.setItem(`visto:${E.id}`, "1");
  }
  intro.addEventListener("click", abrir);

  // =========================================================
  //  RECORRIDO
  // =========================================================
  function entradaPagina() {
    ScrollTrigger.batch(".sube", { start: "top 90%", onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out", stagger: 0.09, overwrite: true }) });
    const al = (t, start = "top 82%") => ({ scrollTrigger: { trigger: t, start } });
    // Los títulos se revelan como una pincelada
    $$(".seccion > .titulo, #cierre-nombres").forEach((t) => gsap.from(t, { clipPath: "inset(-20% 100% -20% 0%)", duration: 1.2, ease: "power1.inOut", clearProps: "clipPath", ...al(t) }));
    $$(".cascada").forEach((c) => gsap.from(c, { scaleY: 0, opacity: 0, duration: 1.5, ease: "power3.out", ...al(c, "top 78%") }));
    gsap.from("#aro-dia", { strokeDashoffset: 1, duration: 1.2, ease: "power1.inOut", ...al("#calendario", "top 70%") });
    gsap.from("#cal-flor", { scale: 0, rotation: -120, duration: 0.8, delay: 0.9, ease: "back.out(1.8)", ...al("#calendario", "top 70%") });
    // La enredadera crece con el dedo del invitado
    gsap.fromTo("#guia", { clipPath: "inset(0% -50% 100% -50%)" }, { clipPath: "inset(0% -50% 0% -50%)", ease: "none", scrollTrigger: { trigger: ".enredadera", start: "top 72%", end: "bottom 72%", scrub: 0.5 } });
    $$(".programa img").forEach((f) => gsap.from(f, { scale: 0, rotation: -90, duration: 0.9, ease: "back.out(1.6)", ...al(f.parentElement, "top 70%") }));
    gsap.from(".paleta span", { scale: 0, duration: 0.7, ease: "back.out(1.7)", stagger: 0.09, ...al(".paleta", "top 88%") });
    $$(".galeria .foto").forEach((f) => gsap.from(f, { clipPath: "ellipse(0% 0% at 50% 50%)", duration: 1.3, ease: "power2.out", clearProps: "clipPath", ...al(f) }));
    gsap.from(".galeria .ramito img", { scale: 0, opacity: 0, duration: 1.2, delay: 0.5, ease: "back.out(1.3)", stagger: 0.15, ...al(".galeria", "top 70%") });
    gsap.from(".prado", { scaleY: 0.1, opacity: 0, duration: 1.5, ease: "power3.out", ...al(".jardin", "top 75%") });
    lluvia($("cierre"), 9);
    ScrollTrigger.refresh();
  }

  // =========================================================
  //  CONFIRMACIÓN
  // =========================================================
  const form = $("form");
  const nombre = $("f-nombre");
  const acomp = $("f-acomp");
  const gracias = $("gracias");
  const clave = (c) => `rsvp:${E.id}:${c}`;
  const miClave = () => (invitado ? clave(invitado.codigo) : localStorage.getItem(clave("yo")));
  const leer = () => { try { return JSON.parse(localStorage.getItem(miClave())); } catch { return null; } };

  (E.menu || []).forEach((b, i) => {
    const l = crear("label", "bebida");
    const c = crear("input");
    c.type = "checkbox"; c.name = "bebida"; c.value = b; c.id = `beb-${i}`;
    l.append(c, crear("span", null, b));
    $("bebidas").append(l);
  });

  async function guardar(r) {
    let k = miClave();
    if (!k) {
      const azar = crypto.getRandomValues(new Uint32Array(2)).join("").slice(0, 12);
      k = clave(`libre:${Date.now().toString(36)}${azar}`);
    }
    if (E.rsvpEndpoint) {
      const res = await fetch(E.rsvpEndpoint, {
        method: "POST",
        body: JSON.stringify({ evento: E.id, libreId: invitado ? "" : k.split(":libre:")[1], ...r, bebidas: r.bebidas.join(", ") }),
      });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j || !j.ok) throw new Error((j && j.error) || `HTTP ${res.status}`);
    }
    if (!invitado) localStorage.setItem(clave("yo"), k);
    localStorage.setItem(k, JSON.stringify(r));
  }

  const maxAcomp = invitado ? invitado.lugares - 1 : E.maxAcompanantesGeneral;
  for (let n = 0; n <= maxAcomp; n++) acomp.append(new Option(n === 0 ? "Sin acompañantes" : n === 1 ? "1 acompañante" : `${n} acompañantes`, n));
  if (invitado) {
    nombre.value = invitado.nombre;
    nombre.readOnly = true;
    texto("op-si", varios ? "Sí, ahí estaremos" : "Sí, con mucho gusto");
    texto("op-no", varios ? "Lo sentimos, no podremos asistir" : "Lo siento, no podré asistir");
    acomp.value = String(maxAcomp);
    texto("ayuda-acomp", varios ? `Tienen ${invitado.lugares} lugares reservados en total.` : "");
  }
  texto("rsvp-limite", `Te agradeceremos confirmar antes del ${E.confirmarAntesDe}.`);

  function actualizarCampos() {
    const va = form.va.value;
    $("campo-acomp").hidden = va !== "si" || maxAcomp === 0;
    $("campo-bebidas").hidden = va !== "si" || !(E.menu || []).length;
    $("campo-restr").hidden = va !== "si";
    if (animar) ScrollTrigger.refresh();
  }
  actualizarCampos();
  form.addEventListener("change", (e) => { if (e.target.name === "va") actualizarCampos(); });

  function marcarError(campo, idError, msg) {
    $(idError).textContent = msg;
    campo.classList.toggle("invalido", !!msg);
  }
  nombre.addEventListener("input", () => marcarError(nombre.closest(".campo"), "e-nombre", ""));
  form.addEventListener("change", (e) => { if (e.target.name === "va") marcarError(e.target.closest(".campo"), "e-va", ""); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const n = nombre.value.trim().replace(/\s+/g, " ");
    const va = form.va.value;
    let primero = null;
    if (n.length < 3) { marcarError(nombre.closest(".campo"), "e-nombre", "Escribe tu nombre, por favor."); primero ??= nombre; }
    if (!va) { marcarError(form.querySelector("fieldset"), "e-va", "Cuéntanos si podrás acompañarnos."); primero ??= form.querySelector('input[name="va"]'); }
    if (primero) { primero.focus(); return; }

    const a = va === "si" ? Number(acomp.value || 0) : 0;
    const r = {
      codigo: invitado ? invitado.codigo : null,
      nombre: n, va, acompanantes: a, cuantos: va === "si" ? 1 + a : 0,
      bebidas: va === "si" ? $$('input[name="bebida"]:checked', form).map((c) => c.value) : [],
      restricciones: va === "si" ? $("f-restr").value.trim() : "",
      fecha: new Date().toISOString(),
    };
    const anterior = leer();
    if (va === "si" && anterior && anterior.flor) r.flor = anterior.flor;
    const boton = $("enviar");
    boton.disabled = true;
    boton.textContent = "Enviando…";
    $("e-envio").textContent = "";
    try {
      await Promise.all([guardar(r), espera(650)]);
      estadoConfirmado(r);
      mostrarGracias(r, true);
    } catch {
      $("e-envio").textContent = "No pudimos enviar tu respuesta. Revisa tu conexión e inténtalo de nuevo.";
    } finally {
      boton.disabled = false;
      boton.textContent = "Enviar respuesta";
    }
  });

  function mostrarGracias(r, animado) {
    const nombreCorto = r.nombre.split(" ")[0];
    form.hidden = true;
    $("rsvp-limite").hidden = true;
    gracias.hidden = false;
    if (r.va === "si") {
      texto("gracias-titulo", invitado && /^familia/i.test(invitado.nombre) ? "¡Gracias, familia!" : / y /i.test(r.nombre) ? `¡Gracias, ${r.nombre}!` : `¡Gracias, ${nombreCorto}!`);
      texto("gracias-texto", r.cuantos === 1
        ? `Tu lugar está confirmado. Nos vemos en ${E.lugar.nombre}.`
        : `Confirmaste ${r.cuantos} lugares. Nos vemos en ${E.lugar.nombre}.`);
    } else {
      texto("gracias-titulo", "Te vamos a extrañar");
      texto("gracias-texto", "Gracias por avisarnos. Ese día también estarás en nuestros corazones.");
    }
    if (animado) {
      gracias.focus({ preventScroll: true });
      $("rsvp").querySelector(".titulo").scrollIntoView({ behavior: animar ? "smooth" : "auto", block: "start" });
      if (animar) gsap.from(gracias.children, { opacity: 0, y: 16, duration: 1, ease: "power3.out", stagger: .12 });
    }
    if (animar) ScrollTrigger.refresh();
  }

  $("cambiar").addEventListener("click", () => {
    const r = leer();
    gracias.hidden = true;
    $("rsvp-limite").hidden = false;
    form.hidden = false;
    if (r) {
      if (!invitado) nombre.value = r.nombre;
      const radio = form.querySelector(`input[name="va"][value="${r.va}"]`);
      if (radio) radio.checked = true;
      acomp.value = String(Math.min(r.acompanantes || 0, maxAcomp));
      $$('input[name="bebida"]', form).forEach((c) => { c.checked = (r.bebidas || []).includes(c.value); });
      $("f-restr").value = r.restricciones || "";
    }
    actualizarCampos();
  });

  // La barra aparece al pasar la portada y se quita cuando ya está en la confirmación
  {
    const mano = $("a-mano"), dentro = { portada: true, rsvp: false, cierre: false };
    const ojo = new IntersectionObserver((es) => {
      es.forEach((e) => { dentro[e.target.id] = e.isIntersecting; });
      mano.classList.toggle("ver", !dentro.portada && !dentro.rsvp && !dentro.cierre);
    }, { rootMargin: "-15% 0px -15% 0px" });
    ["portada", "rsvp", "cierre"].forEach((i) => ojo.observe($(i)));
  }

  // =========================================================
  //  PLANTA TU FLOR
  // =========================================================
  const PARA_PLANTAR = [["rosada", "Rosa"], ["crema", "Crema"], ["durazno", "Durazno"], ["roja", "Roja"]];
  function mostrarFlor(r, crece) {
    const hay = !!(r && r.va === "si" && PARA_PLANTAR.some(([n]) => n === r.flor));
    $("mi-flor").hidden = !hay;
    $("mi-lugar").hidden = !!r && (hay || r.va !== "si");
    if (r && r.va === "si" && !hay) { texto("mi-lugar", "Elige tu flor para plantarla aquí"); }
    if (!hay) return;
    $("mi-flor-img").src = `botanica/${r.flor}.webp`;
    $("mi-flor-img").alt = `La flor de ${r.nombre}`;
    texto("mi-flor-nombre", r.nombre);
    if (!crece) return;
    $("cierre").querySelector(".jardin").scrollIntoView({ behavior: animar ? "smooth" : "auto", block: "end" });
    if (!animar) return;
    gsap.timeline({ delay: 0.9 })
      .fromTo("#mi-flor i", { scaleY: 0 }, { scaleY: 1, duration: 1.5, ease: "power2.out" })
      .fromTo("#mi-flor-img", { scale: 0, rotation: -140, y: 120 }, { scale: 1, rotation: 0, y: 0, duration: 1.5, ease: "back.out(1.4)" }, 0.5)
      .fromTo("#mi-flor-nombre", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6 }, 1.6);
  }
  PARA_PLANTAR.forEach(([n, t]) => {
    const l = crear("label"), c = crear("input");
    c.type = "radio"; c.name = "flor"; c.value = n;
    l.append(c, flor(n), crear("small", null, t));
    $("plantar-flores").append(l);
    c.addEventListener("change", async () => {
      const r = leer();
      if (!r) return;
      r.flor = n;
      mostrarFlor(r, true);
      try { await guardar(r); texto("plantar-nota", "Tu flor ya está en el jardín."); }
      catch { texto("plantar-nota", "No pudimos guardar tu flor. Inténtalo de nuevo."); }
    });
  });
  function estadoConfirmado(r) {
    const si = r && r.va === "si";
    texto("mano-rsvp", si ? "Confirmado" : r ? "Mi respuesta" : "Confirmar");
    texto("portada-boton", si ? "Ya confirmaste, ver detalles" : r ? "Ver mi respuesta" : "Confirmar asistencia");
    $("plantar").hidden = !si;
    $$('input[name="flor"]').forEach((c) => { c.checked = !!(si && r.flor === c.value); });
    mostrarFlor(r, false);
  }

  const previa = leer();
  estadoConfirmado(previa);
  if (previa) mostrarGracias(previa, false);
})();
