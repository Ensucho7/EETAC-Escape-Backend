"use strict";

/* ---------- API i sessió ---------- */
const api = "/dsaApp/";
const sessionKey = "eetacEscape.userId";
const themeKey = "eetacEscape.theme";
const userId = localStorage.getItem(sessionKey);
const userPath = "users/" + encodeURIComponent(userId);

async function request(path, method = "GET", data) {
    const options = { method };
    if (data !== undefined) {
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify(data);
    }
    let response;
    try {
        response = await fetch(api + path, options);
    } catch {
        throw new Error("No s'ha pogut connectar amb el servidor.");
    }
    const type = response.headers.get("Content-Type") || "";
    const body = type.includes("application/json") ? await response.json() : null;
    if (!response.ok) {
        if (response.status === 402) throw new Error("No tens prou ECTS.");
        throw new Error(body?.error || "Error del servidor (" + response.status + ").");
    }
    return body;
}

function requireSession() {
    if (!userId) {
        const here = location.pathname.split("/").pop() || "home.html";
        location.replace("login.html?next=" + encodeURIComponent(here));
        return false;
    }
    return true;
}

function logout() {
    localStorage.removeItem(sessionKey);
    location.assign("index.html");
}

/* ---------- Tema ---------- */
const themes = { blau: "Clar · Blau", verd: "Clar · Verd", taronja: "Clar · Taronja", fosc: "Fosc · Blau" };
function applyTheme(name) {
    if (!themes[name]) name = "blau";
    document.documentElement.dataset.theme = name;
    localStorage.setItem(themeKey, name);
}
applyTheme(localStorage.getItem(themeKey));

/* ---------- Icones i il·lustracions (SVG) ---------- */
const stroke = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const icons = {
    inici: `<svg viewBox="0 0 24 24" ${stroke}><path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z"/></svg>`,
    botiga: `<svg viewBox="0 0 24 24" ${stroke}><path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`,
    inventari: `<svg viewBox="0 0 24 24" ${stroke}><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg>`,
    ranquing: `<svg viewBox="0 0 24 24" ${stroke}><path d="M4 20h16M6 20v-6h4v6M10 20V9h4v11M14 20v-8h4v8"/></svg>`,
    perfil: `<svg viewBox="0 0 24 24" ${stroke}><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>`,
    sortir: `<svg viewBox="0 0 24 24" ${stroke}><path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/></svg>`,
    ects: `<svg viewBox="0 0 24 24" ${stroke}><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/></svg>`,
    fletxa: `<svg viewBox="0 0 24 24" ${stroke}><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
    info: `<svg viewBox="0 0 24 24" ${stroke}><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>`,
    fragment: `<svg viewBox="0 0 64 64"><path fill="currentColor" d="M22 8h12v6H22zM16 14h18v6H16zM10 20h36v6H10zM4 26h48v12H4zM10 38h36v6H10zM16 44h24v6H16zM22 50h12v6H22zM48 2h8v8h-8z"/></svg>`
};

const logo = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="8" y="3.5" width="16" height="23" rx="1" fill="var(--accent)" stroke="var(--ink)" stroke-width="2.5"/><circle cx="16" cy="13.5" r="2.4" fill="var(--on-accent)"/><path d="M15 15h2l.6 5h-3.2z" fill="var(--on-accent)"/><path d="M4 28.5h24" stroke="var(--ink)" stroke-width="3" stroke-linecap="square"/></svg>`;

/* Una forma per assignatura, com les estacions del metro */
const stationShapes = {
    MV: '<circle class="shape" cx="15" cy="15" r="11"/>',
    CESA: '<path class="shape" d="M15 4 27 25H3z"/>',
    INFO: '<rect class="shape" x="5" y="5" width="20" height="20" rx="1.5"/>',
    ERM: '<path class="shape" d="M15 2.5 27.5 15 15 27.5 2.5 15z"/>',
    ER: '<path class="shape" d="M15 3.5 26.5 12l-4.4 13.5H7.9L3.5 12z"/>',
    EG: '<path class="shape" d="m15 3 3.4 7.6 8.1.8-6.1 5.5 1.8 8.1L15 20.8 7.8 25l1.8-8.1-6.1-5.5 8.1-.8z"/>'
};
const stationOrder = ["MV", "CESA", "INFO", "ERM", "ER", "EG"];
function stationSvg(code) {
    return `<svg viewBox="0 0 30 30" aria-hidden="true">${stationShapes[code] || stationShapes.INFO}</svg>`;
}

const itemArt = {
    CAFE: `<svg viewBox="0 0 72 72" fill="none" stroke-width="4"><path class="k" d="M28 10c-3 4 3 6 0 10M38 10c-3 4 3 6 0 10"/><path class="a" stroke="none" d="M16 28h36v14a14 14 0 0 1-14 14h-8a14 14 0 0 1-14-14z"/><path class="ka" d="M52 33h4a6 6 0 0 1 0 12h-5"/><path class="k" d="M12 62h44"/></svg>`,
    PISTA: `<svg viewBox="0 0 72 72" fill="none" stroke-width="4"><circle class="a" stroke="none" cx="36" cy="30" r="18"/><path class="w" d="m29 28 7 7 7-7"/><path class="k" d="M28 54h16M30 62h12"/></svg>`,
    CASC: `<svg viewBox="0 0 72 72" fill="none" stroke-width="4"><path class="a" stroke="none" d="M12 46a24 24 0 0 1 48 0z"/><path class="w" d="M36 24v22M26 28l3 18M46 28l-3 18"/><path class="k" d="M8 50h56"/></svg>`
};
function artFor(id) {
    return itemArt[id] || `<svg viewBox="0 0 72 72"><rect class="a" x="16" y="16" width="40" height="40" rx="8"/></svg>`;
}

/* ---------- Text i format ---------- */
const levelNames = {
    MV: "Mecànica de vol", CESA: "CESA", INFO: "Informàtica",
    ERM: "Estructures", ER: "Emissors i receptors", EG: "Expressió gràfica"
};
const itemCopy = {
    CAFE: { nom: "Cafè", descripcio: "Recupera energia entre classes. Un error més abans de perdre." },
    PISTA: { nom: "Pista extra", descripcio: "Desbloqueja una pista a qualsevol assignatura." },
    CASC: { nom: "Casc", descripcio: "Imprescindible per sobreviure a Estructures (ERM)." }
};
function itemName(item) { return itemCopy[item.id]?.nom || item.nom || item.id; }
function itemDescription(item) { return itemCopy[item.id]?.descripcio || item.descripcio || ""; }
function levelName(level) { return levelNames[level.assignatura] || levelNames[level.id] || level.nom; }

function formatNumber(n) { return Number(n || 0).toLocaleString("ca-ES"); }
function formatTime(seconds) {
    const s = Math.max(0, Number(seconds) || 0);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    if (h) return `${h} h ${m} min`;
    if (m) return `${m} min ${String(r).padStart(2, "0")} s`;
    return `${r} s`;
}
function initial(name) { return (name || "?").trim().charAt(0).toUpperCase(); }

function el(tag, attrs = {}, html = "") {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else node.setAttribute(k, v);
    }
    if (html) node.innerHTML = html;
    return node;
}

/* ---------- Capçalera i navegació ---------- */
const pages = [
    ["inici", "Inici", "home.html"],
    ["botiga", "Botiga", "shop.html"],
    ["inventari", "Inventari", "inventory.html"],
    ["ranquing", "Rànquing", "ranking.html"],
    ["perfil", "Perfil", "profile.html"]
];

function renderShell() {
    const current = document.body.dataset.page;
    const links = (withIcons) => pages.filter(([key]) => withIcons || key !== "perfil").map(([key, label, href]) =>
        `<a href="${href}"${key === current ? ' aria-current="page"' : ""}>${withIcons ? icons[key] : ""}<span>${label}</span></a>`).join("");

    const header = document.getElementById("appHeader");
    if (!header) return;
    {
        header.className = "site-header";
        header.innerHTML = `<div class="shell">
            <a class="brand" href="home.html" aria-label="EETAC Escape, inici del joc">${logo}<span>eetac <b>escape</b></span></a>
            <nav class="nav" aria-label="Navegació principal">${links(false)}</nav>
            <div class="player">
              <a class="chip chip-link" href="ects.html" title="ECTS disponibles · Compra'n més"${current === "ects" ? ' aria-current="page"' : ""}>${icons.ects}<span data-ects>—</span> ECTS<span class="plus" aria-hidden="true">+</span></a>
              <a class="avatar" href="profile.html" aria-label="El teu perfil"${current === "perfil" ? ' aria-current="page"' : ""} data-initial>·</a>
            </div></div>`;
    }
    const tabbar = el("nav", { class: "tabbar", "aria-label": "Navegació" }, links(true));
    document.body.append(tabbar);
    document.body.append(el("div", { class: "toasts", "aria-live": "polite" }));
}

function setPlayer(user) {
    document.querySelectorAll("[data-ects]").forEach(n => { n.textContent = formatNumber(user.ects); });
    document.querySelectorAll("[data-initial]").forEach(n => { n.textContent = initial(user.username); });
}

/* ---------- Estat, accions i avisos ---------- */
function showStatus(message, isError = false) {
    const status = document.getElementById("status");
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("error", isError);
}

async function runAction(action, controls = []) {
    controls.forEach(c => { c.disabled = true; });
    try {
        await action();
    } catch (error) {
        showStatus(error.message, true);
    } finally {
        controls.forEach(c => { c.disabled = false; });
    }
}

function toast(title, detail) {
    const box = document.querySelector(".toasts");
    if (!box) return;
    const t = el("div", { class: "toast", role: "status" },
        `<span class="ico">${icons.fragment}</span><span><small></small><strong></strong></span>`);
    t.querySelector(".ico").style.color = "var(--on-accent)";
    t.querySelector("small").textContent = title;
    t.querySelector("strong").textContent = detail;
    box.append(t);
    setTimeout(() => { t.classList.add("out"); t.addEventListener("animationend", () => t.remove()); }, 3000);
}

/* Comptador d'ECTS: compta xifra a xifra i mostra la diferència flotant */
function animateNumber(node, from, to, duration = 500) {
    if (!node) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || from === to) {
        node.textContent = formatNumber(to);
        return;
    }
    const start = performance.now();
    const step = now => {
        const p = Math.min(1, (now - start) / duration);
        node.textContent = formatNumber(Math.round(from + (to - from) * p));
        if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}
function showDelta(node, delta) {
    if (!node || !delta) return;
    node.textContent = (delta > 0 ? "+" : "−") + Math.abs(delta);
    node.classList.toggle("up", delta > 0);
    node.classList.remove("show");
    void node.offsetWidth;
    node.classList.add("show");
}

function segBar(total, done) {
    const bar = el("span", { class: "seg", role: "img", "aria-label": `${done} de ${total}` });
    for (let i = 0; i < total; i++) {
        bar.append(el("i", { class: i < done ? "on" : i === done ? "next" : "" }));
    }
    return bar;
}

/* ---------- Paquets d'ECTS (compra simulada) ---------- */
function formatEur(cents) {
    return (Number(cents || 0) / 100).toLocaleString("ca-ES", { style: "currency", currency: "EUR" });
}
function coinArt(count) {
    // Una moneda que gira i, a sota, una pila que creix amb la mida del paquet
    const flats = Array.from({ length: Math.min(count, 5) }, (_, i) =>
        `<span class="coin flat" style="bottom:${i * 7}px"></span>`).join("");
    return `<div class="coin-stack" aria-hidden="true">${flats}<span class="coin spin" style="bottom:${Math.min(count, 5) * 7 + 10}px"><b></b><i></i></span></div>`;
}
function packCard(pack, index, onBuy, buyLabel = "Compra") {
    const card = el("article", { class: "pack reveal" + (pack.destacat ? " hot" : ""), style: `--d:${index}` },
        `${pack.destacat ? '<span class="ribbon">El més triat</span>' : ""}
         <div class="coins">${coinArt(index + 1)}</div>
         <div class="stack" style="gap:4px"><p class="label"></p>
           <p class="amount"><span class="number"></span><span class="label">ECTS</span></p>
           <p class="bonus"></p></div>
         <p class="eur"></p>`);
    card.querySelector(".stack .label").textContent = pack.nom;
    card.querySelector(".amount .number").textContent = formatNumber(pack.ects);
    card.querySelector(".bonus").textContent = pack.bonus ? `+${formatNumber(pack.bonus)} de regal` : "";
    card.querySelector(".eur").textContent = formatEur(pack.preuCentims);
    const btn = el("button", { class: "btn " + (pack.destacat ? "btn-primary" : "btn-ghost"), type: "button" });
    btn.textContent = buyLabel;
    btn.setAttribute("aria-label", `${buyLabel}: ${pack.nom}, ${pack.ects + pack.bonus} ECTS per ${formatEur(pack.preuCentims)} (simulat)`);
    btn.addEventListener("click", () => onBuy(pack, btn));
    card.append(btn);
    return card;
}

renderShell();

/* Fa la web instal·lable com a app (PWA) */
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
}
