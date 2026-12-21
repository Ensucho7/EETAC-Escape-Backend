"use strict";

/* Pàgina principal pública: efectes d'scroll, ruta, botiga, paquets i rànquing en directe.
   El model 3D de la portada és a landing-3d.js (mòdul a part, opcional). */

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp01 = v => Math.min(1, Math.max(0, v));

const stations = [
    { code: "MV", text: "Fes volar el planador sense entrar en pèrdua. La sustentació no perdona." },
    { code: "CESA", text: "Els senyals arriben desordenats. Desxifra'ls abans que s'acabi el temps." },
    { code: "INFO", text: "La porta del laboratori es tanca amb codi. Troba l'error i compila." },
    { code: "ERM", text: "Calcula les forces de l'estructura. I porta casc, per si de cas." },
    { code: "ER", text: "Sintonitza la freqüència correcta entre tot el soroll de l'edifici." },
    { code: "EG", text: "Amb els cinc fragments, dibuixa el plànol complet i troba la sortida." }
];

/* ---------- Capçalera: logo, sessió i progrés ---------- */
function initNav() {
    document.querySelectorAll("#lbrand, #fbrand").forEach(b => b.insertAdjacentHTML("afterbegin", logo));
    if (userId) {
        // Amb sessió iniciada, els botons porten directament al joc
        const go = '<a class="btn btn-primary btn-s" href="home.html">El meu tauler <span aria-hidden="true">→</span></a>';
        document.getElementById("navCta").innerHTML = go;
        const hero = document.querySelector("#heroCta .btn-primary");
        hero.href = "home.html";
        hero.firstChild.textContent = "Continua la partida ";
        const fin = document.querySelectorAll("#finalCta .btn");
        fin[0].href = "home.html"; fin[0].firstChild.textContent = "Torna al joc ";
        fin[1].href = "ects.html"; fin[1].textContent = "Compra ECTS";
    }
}

/* ---------- Bucle d'scroll únic (rAF) ---------- */
function initScroll() {
    const nav = document.getElementById("lnav");
    const bar = document.getElementById("scrollProgress");
    const hero = document.getElementById("hero");
    const copy = document.getElementById("heroCopy");
    const cue = document.getElementById("scrollCue");
    const flash = document.getElementById("heroFlash");
    const ruta = document.getElementById("ruta");
    const marquee = document.getElementById("marquee");
    const links = [...document.querySelectorAll(".lnav-links a")];
    const targets = links.map(a => document.querySelector(a.getAttribute("href")));

    let lastY = scrollY, velocity = 0, marqueeX = 0, ticking = false;

    const onFrame = () => {
        ticking = false;
        const y = scrollY, vh = innerHeight;
        const docH = document.documentElement.scrollHeight - vh;
        bar.style.transform = `scaleX(${docH > 0 ? y / docH : 0})`;
        nav.classList.toggle("solid", y > 24);

        // Portada: el text puja i s'esvaeix; al final, un flaix blanc com si creuessis la porta
        const heroP = clamp01(y / (hero.offsetHeight - vh));
        window.heroProgress = heroP;
        if (!reduceMotion) {
            copy.style.transform = `translateY(${-heroP * 140}px)`;
            copy.style.opacity = String(clamp01(1 - heroP * 2.2));
            cue.style.opacity = String(clamp01(1 - heroP * 6));
            flash.style.opacity = String(clamp01((heroP - .82) / .18));
        }

        // Ruta: progrés dins la secció fixada
        const r = ruta.getBoundingClientRect();
        const routeP = clamp01(-r.top / (ruta.offsetHeight - vh));
        setRoute(routeP);

        // Enllaç actiu
        let active = -1;
        targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < vh * .4) active = i; });
        links.forEach((a, i) => a.classList.toggle("on", i === active));

        lastY = y;
    };

    // La franja es mou sola i accelera amb la velocitat de l'scroll
    const marqueeLoop = () => {
        const dy = scrollY - lastY;
        velocity += (dy - velocity) * .1;
        marqueeX -= .6 + Math.abs(velocity) * .35;
        const half = marquee.scrollWidth / 2;
        if (half && -marqueeX > half) marqueeX += half;
        marquee.style.transform = `translateX(${marqueeX}px) skewX(${Math.max(-12, Math.min(12, -velocity * .4))}deg)`;
        requestAnimationFrame(marqueeLoop);
    };

    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }, { passive: true });
    addEventListener("resize", onFrame);
    onFrame();
    if (!reduceMotion) requestAnimationFrame(marqueeLoop);
}

/* ---------- La ruta ---------- */
let routeItems = [], currentStation = -1;
function initRoute() {
    const list = document.getElementById("lineStops");
    routeItems = stations.map(s => {
        const li = el("li", {}, `<span class="mark">${stationSvg(s.code)}</span><span class="code">${s.code}</span>`);
        list.append(li);
        return li;
    });
    const marquee = document.getElementById("marquee");
    const chunk = () => stations.map((s, i) =>
        `<span${i % 2 ? ' class="ghost"' : ""}>${levelNames[s.code]}</span><span>${stationSvg(s.code)}</span>`).join("");
    marquee.innerHTML = `<span>${chunk()}</span><span>${chunk()}</span>`;
}
function setRoute(p) {
    const fill = document.getElementById("lineFill");
    const vertical = matchMedia("(max-width: 720px)").matches;
    fill.style.transform = vertical ? `scaleY(${p})` : `scaleX(${p})`;
    const idx = Math.min(stations.length - 1, Math.floor(p * stations.length * .999));
    routeItems.forEach((li, i) => {
        li.classList.toggle("on", i <= idx);
        li.classList.toggle("now", i === idx);
    });
    if (idx !== currentStation) {
        currentStation = idx;
        showStation(idx);
    }
}
function showStation(i) {
    const s = stations[i];
    const card = document.getElementById("stationCard");
    document.getElementById("stationShape").innerHTML = stationSvg(s.code);
    document.getElementById("stationCode").textContent = `Parada ${i + 1} de 6 · ${s.code}`;
    document.getElementById("stationName").textContent = levelNames[s.code];
    document.getElementById("stationText").textContent = s.text;
    document.getElementById("stationReward").innerHTML = i < 5
        ? `<span>${icons.ects.replace("<svg", '<svg width="14" height="14"')} +10 ECTS</span><span>Fragment ${i + 1}/5</span>`
        : `<span>+20 ECTS</span><span>Calen els 5 fragments</span><span>Sortida</span>`;
    card.classList.remove("swap");
    void card.offsetWidth;
    card.classList.add("swap");
}

/* ---------- Aparicions ---------- */
function initReveal() {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -10% 0px" });
    const observe = root => root.querySelectorAll(".reveal:not(.in)").forEach(n => io.observe(n));
    observe(document);
    return observe;
}

/* ---------- Botiga amb inclinació 3D ---------- */
function initTilt() {
    document.querySelectorAll(".tilt").forEach(card => {
        card.querySelector(".art").innerHTML = artFor(card.dataset.item);
        if (reduceMotion) return;
        card.addEventListener("pointermove", e => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
            card.style.setProperty("--ry", `${(x - .5) * 16}deg`);
            card.style.setProperty("--rx", `${(.5 - y) * 12}deg`);
            card.style.setProperty("--mx", `${x * 100}%`);
            card.style.setProperty("--my", `${y * 100}%`);
        });
        card.addEventListener("pointerleave", () => {
            card.style.setProperty("--rx", "0deg");
            card.style.setProperty("--ry", "0deg");
        });
    });
}

/* ---------- Paquets d'ECTS ---------- */
async function initPacks(observe) {
    const box = document.getElementById("landingPacks");
    try {
        const packs = await request("ects/packs");
        box.replaceChildren(...packs.map((p, i) => packCard(p, i, pack => {
            const target = "ects.html#" + pack.id;
            location.assign(userId ? target : "login.html?next=" + encodeURIComponent(target));
        }, userId ? "Compra" : "Entra i compra")));
        observe(box);
    } catch {
        box.replaceChildren(el("p", { class: "empty", text: "No s'han pogut carregar els paquets." }));
    }
}

/* ---------- Rànquing i comptadors en directe ---------- */
function countUp(node, to) {
    if (reduceMotion) { node.textContent = formatNumber(to); return; }
    const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        animateNumber(node, 0, to, 1200);
    });
    io.observe(node);
}
async function initRanking() {
    const board = document.getElementById("liveBoard");
    try {
        const [games, levels] = await Promise.all([request("ranking"), request("levels").catch(() => [])]);
        countUp(document.getElementById("cLevels"), levels.length || 6);
        countUp(document.getElementById("cFrags"), 5);
        countUp(document.getElementById("cGames"), games.length);

        const best = new Map();
        for (const g of games) if (!best.has(g.userId)) best.set(g.userId, g);
        const top = [...best.values()].slice(0, 5);
        if (!top.length) {
            board.innerHTML = `<li class="empty-board"><strong>Encara ningú no ha escapat.</strong><span>El primer lloc és teu.</span><a class="btn btn-primary" href="${userId ? "home.html" : "login.html?mode=register"}">Vull ser el primer</a></li>`;
            return;
        }
        const names = new Map();
        await Promise.all(top.map(g => request("users/" + encodeURIComponent(g.userId))
            .then(u => names.set(g.userId, u.username)).catch(() => {})));
        board.replaceChildren(...top.map((g, i) => {
            const name = names.get(g.userId) || "Jugador";
            const li = el("li", {}, `<span class="pos">${i + 1}</span><span class="avatar"></span><span class="who"><strong></strong><span class="label"></span></span><span class="score"></span>`);
            li.querySelector(".avatar").textContent = initial(name);
            li.querySelector("strong").textContent = name + (g.userId === userId ? " (tu)" : "");
            li.querySelector(".who .label").textContent = formatTime(g.tempsEmprat);
            li.querySelector(".score").textContent = formatNumber(g.puntuacio);
            return li;
        }));
    } catch {
        board.innerHTML = '<li class="empty-board"><span>No s\'ha pogut carregar el rànquing.</span></li>';
    }
}

initNav();
initRoute();
initScroll();
const observeReveals = initReveal();
initTilt();
initPacks(observeReveals);
initRanking();
