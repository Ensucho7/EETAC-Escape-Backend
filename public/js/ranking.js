"use strict";

function initRanking() {
    if (!requireSession()) return;

    runAction(async () => {
        const [me, games] = await Promise.all([request(userPath), request("ranking")]);
        setPlayer(me);

        // Millor partida per jugador
        const best = new Map();
        for (const g of games) if (!best.has(g.userId)) best.set(g.userId, g);
        const rows = [...best.values()];
        const names = new Map([[me.id, me.username]]);
        await Promise.all(rows.slice(0, 20).filter(g => !names.has(g.userId)).map(g =>
            request("users/" + encodeURIComponent(g.userId)).then(u => names.set(g.userId, u.username)).catch(() => {})));
        const name = id => names.get(id) || id;

        document.getElementById("rankCount").textContent = `${rows.length} jugadors`;
        const podium = document.getElementById("podium");
        const order = [[1, "second", "var(--silver)"], [0, "first", "var(--gold)"], [2, "third", "var(--bronze)"]];
        podium.replaceChildren(...order.filter(([i]) => rows[i]).map(([i, cls, medal]) => {
            const g = rows[i];
            const col = el("div", { class: "col " + cls, style: `--medal:${medal}` },
                `<span class="avatar"></span><span class="who"><strong></strong><span class="label"></span></span><span class="block">${i + 1}</span>`);
            col.querySelector(".avatar").textContent = initial(name(g.userId));
            col.querySelector("strong").textContent = name(g.userId);
            col.querySelector(".who .label").textContent = `${formatNumber(g.puntuacio)} pts · ${formatTime(g.tempsEmprat)}`;
            return col;
        }));

        const board = document.getElementById("board");
        board.replaceChildren(...rows.slice(3, 20).map((g, k) => {
            const e = el("div", { class: "entry" + (g.userId === me.id ? " me" : "") },
                '<span class="pos"></span><span class="who"></span><span class="label"></span><span class="score"></span>');
            e.querySelector(".pos").textContent = String(k + 4).padStart(2, "0");
            e.querySelector(".who").textContent = name(g.userId) + (g.userId === me.id ? " (tu)" : "");
            e.querySelector(".label").textContent = formatTime(g.tempsEmprat);
            e.querySelector(".score").textContent = formatNumber(g.puntuacio);
            return e;
        }));
        showStatus(rows.length ? "" : "Encara no hi ha partides acabades. Sigues el primer!");
    });
}

initRanking();
