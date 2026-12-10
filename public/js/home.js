"use strict";

const fragmentIds = ["FRAG_MV", "FRAG_CESA", "FRAG_INFO", "FRAG_ERM", "FRAG_ER"];

function greeting() {
    const h = new Date().getHours();
    return h < 13 ? "Bon dia" : h < 20 ? "Bona tarda" : "Bona nit";
}

function renderRoute(levels, user, onPick) {
    const route = document.getElementById("route");
    route.replaceChildren();
    levels.forEach((level, i) => {
        const state = level.ordre < user.nivellActual ? "done" : level.ordre === user.nivellActual ? "current" : "locked";
        const li = el("li", { class: state, style: `--i:${i}` });
        const btn = el("button", { class: "stop", type: "button", "aria-label": `${levelName(level)} (${state === "done" ? "superada" : state === "current" ? "actual" : "pendent"})` },
            `<span class="mark">${stationSvg(level.assignatura || level.id)}</span><span class="text"><span class="code"></span><br /><span class="name"></span></span>`);
        btn.querySelector(".code").textContent = level.assignatura || level.id;
        btn.querySelector(".name").textContent = levelName(level);
        if (state === "current") btn.setAttribute("aria-current", "step");
        btn.addEventListener("click", () => onPick(level));
        li.append(btn);
        route.append(li);
    });
    const done = levels.filter(l => l.ordre < user.nivellActual).length;
    const progress = document.getElementById("routeProgress");
    progress.replaceChildren(segBar(levels.length, done), el("span", { class: "label", text: `${done}/${levels.length}` }));
}

function renderHead(levels, user) {
    const current = levels.find(l => l.ordre === user.nivellActual) || levels[0];
    document.getElementById("greeting").textContent = `${greeting()}, ${user.username}`;
    if (!current) return null;
    document.getElementById("nextName").textContent = (current.assignatura || current.id) + ".";
    const reward = current.recompensaEcts ? `guanyaràs ${current.recompensaEcts} ECTS` : "guanyaràs ECTS";
    document.getElementById("nextLead").textContent = current.ordre === 6
        ? `Supera ${levelName(current)} amb els cinc fragments i escapa de l'EETAC.`
        : `Supera ${levelName(current)} i ${reward} i un fragment nou.`;
    return current;
}

function renderStats(user, games, fragments) {
    setPlayer(user);
    document.getElementById("statEcts").textContent = formatNumber(user.ects);
    document.getElementById("statFrags").textContent = `${fragments}/5`;
    const best = games.filter(g => g.completat).sort((a, b) => b.puntuacio - a.puntuacio)[0];
    document.getElementById("statBest").textContent = best ? formatNumber(best.puntuacio) : "—";
    document.getElementById("statBestNote").textContent = best ? "La teva millor partida" : "Encara cap partida acabada";
    document.getElementById("statGames").textContent = games.length;
    const total = games.reduce((s, g) => s + (g.tempsEmprat || 0), 0);
    document.getElementById("statTime").textContent = games.length ? `${formatTime(total)} jugades` : "Comença al joc";
}

async function loadHints(level, user) {
    const box = document.getElementById("hints");
    box.replaceChildren();
    if (!level) return;
    const hints = await request("levels/" + encodeURIComponent(level.id) + "/hints");
    if (!hints.length) {
        box.append(el("p", { class: "empty", text: "Aquesta assignatura no té pistes." }));
        return;
    }
    for (const hint of hints) {
        const row = el("div", { class: "hint" });
        const text = el("p", { class: "secret", "aria-hidden": "true", text: "Pista amagada fins que la desbloquegis." });
        const btn = el("button", { class: "btn btn-secondary", type: "button" });
        btn.textContent = `Desbloqueja · ${hint.cost} ECTS`;
        btn.addEventListener("click", () => runAction(async () => {
            const before = user.ects;
            const used = await request(userPath + "/hints/" + encodeURIComponent(hint.id), "POST");
            text.textContent = used.text;
            text.classList.remove("secret");
            text.removeAttribute("aria-hidden");
            btn.remove();
            user.ects = before - hint.cost;
            setPlayer(user);
            animateNumber(document.getElementById("statEcts"), before, user.ects);
            showStatus(`Pista desbloquejada. Has gastat ${hint.cost} ECTS.`);
        }, [btn]));
        row.append(text, btn);
        box.append(row);
    }
}

function initHome() {
    if (!requireSession()) return;
    let user, levels, current;

    const hintsBtn = document.getElementById("hintsBtn");
    const panel = document.getElementById("hintsPanel");
    hintsBtn.addEventListener("click", () => {
        panel.hidden = !panel.hidden;
        hintsBtn.setAttribute("aria-expanded", String(!panel.hidden));
        hintsBtn.textContent = panel.hidden ? "Veure pistes" : "Amaga les pistes";
        if (!panel.hidden) runAction(() => loadHints(current, user));
    });
    document.getElementById("playBtn").addEventListener("click", e => {
        e.preventDefault();
        showStatus("El joc s'obre des de l'app d'Android. El teu progrés es desa automàticament.");
    });

    const pick = level => {
        if (level.ordre === user.nivellActual) return;
        runAction(async () => {
            user = await request(userPath + "/level", "PUT", { ordre: level.ordre });
            current = renderHead(levels, user);
            renderRoute(levels, user, pick);
            if (!panel.hidden) await loadHints(current, user);
            showStatus(`Nivell canviat a ${levelName(level)}.`);
        }, document.querySelectorAll(".stop"));
    };

    runAction(async () => {
        const [u, lv, games, inventory] = await Promise.all([
            request(userPath), request("levels"),
            request(userPath + "/games").catch(() => []),
            request(userPath + "/inventory").catch(() => [])
        ]);
        user = u;
        levels = lv.sort((a, b) => a.ordre - b.ordre);
        const fragments = inventory.filter(e => fragmentIds.includes(e.itemId) && e.quantitat > 0).length;
        current = renderHead(levels, user);
        renderRoute(levels, user, pick);
        renderStats(user, games, fragments);
        if (!levels.length) showStatus("No hi ha nivells disponibles.");
    });
}

initHome();
