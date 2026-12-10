"use strict";

function initProfile() {
    if (!requireSession()) return;

    const select = document.getElementById("theme");
    for (const [key, label] of Object.entries(themes)) select.add(new Option(label, key));
    select.value = document.documentElement.dataset.theme;
    select.addEventListener("change", () => applyTheme(select.value));
    document.getElementById("logoutBtn").addEventListener("click", logout);

    runAction(async () => {
        const [user, games, inventory, levels] = await Promise.all([
            request(userPath),
            request(userPath + "/games").catch(() => []),
            request(userPath + "/inventory").catch(() => []),
            request("levels").catch(() => [])
        ]);
        setPlayer(user);
        const set = (id, v) => { document.getElementById(id).textContent = v; };
        set("pfAvatar", initial(user.username));
        set("pfName", user.username);
        set("pfEmail", user.email || "");
        const level = levels.find(l => l.ordre === user.nivellActual);
        set("pfLevel", level ? `Nivell ${level.ordre} · ${level.assignatura || level.id}` : `Nivell ${user.nivellActual}`);
        set("pfEcts", formatNumber(user.ects));
        set("pfFrags", `${inventory.filter(e => e.itemId.startsWith("FRAG_") && e.quantitat > 0).length}/5`);
        set("pfTime", formatTime(games.reduce((s, g) => s + (g.tempsEmprat || 0), 0)));
        set("pfGames", games.length);
        const best = games.filter(g => g.completat).reduce((m, g) => Math.max(m, g.puntuacio), 0);
        set("pfBest", best ? formatNumber(best) : "—");
        set("pfHints", games.reduce((s, g) => s + (g.pistesUsades || 0), 0));

        const body = document.querySelector("#games tbody");
        body.replaceChildren(...games.slice().reverse().map(g => {
            const tr = document.createElement("tr");
            const cells = [g.data || "—", null, g.completat ? formatNumber(g.puntuacio) : "—", formatTime(g.tempsEmprat), g.errors];
            cells.forEach((v, i) => {
                const td = tr.insertCell();
                if (i === 1) td.append(el("span", { class: "badge" + (g.completat ? "" : " off"), text: g.completat ? "Completada" : "En curs" }));
                else td.textContent = v;
            });
            return tr;
        }));
        if (!games.length) {
            const td = body.insertRow().insertCell();
            td.colSpan = 5;
            td.className = "muted";
            td.textContent = "Encara no has jugat cap partida.";
        }
    });
}

initProfile();
