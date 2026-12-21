"use strict";

/* Compra d'ECTS amb pagament SIMULAT: no hi ha passarel·la ni es demanen dades bancàries.
   El servidor només rep l'id del paquet i hi suma els ECTS que té definits. */

const wait = ms => new Promise(r => setTimeout(r, ms));

function initEcts() {
    if (!requireSession()) return;
    const grid = document.getElementById("packs");
    const balance = document.getElementById("balance");
    const delta = document.getElementById("delta");
    const dialog = document.getElementById("checkout");
    const steps = [...dialog.querySelectorAll("[data-step]")];
    const payBtn = document.getElementById("coPay");
    let user, packs = [], chosen = null, busy = false, pending = null;

    const show = name => steps.forEach(s => { s.hidden = s.dataset.step !== name; });

    function open(pack) {
        chosen = pack;
        document.getElementById("coPack").textContent = pack.nom + (pack.bonus ? ` · +${pack.bonus} de regal` : "");
        document.getElementById("coEcts").textContent = formatNumber(pack.ects + pack.bonus);
        document.getElementById("coPrice").textContent = formatEur(pack.preuCentims);
        payBtn.textContent = `Paga ${formatEur(pack.preuCentims)} (simulat)`;
        show("pay");
        showStatus("");
        dialog.showModal();
        history.replaceState(null, "", "#" + pack.id);
    }
    function close() {
        if (busy) return;
        dialog.close();
        history.replaceState(null, "", location.pathname);
        // L'animació del saldo es fa en tancar, perquè les monedes no quedin sota el diàleg
        if (pending) { const [a, b] = pending; pending = null; celebrate(a, b); }
    }
    document.getElementById("coClose").addEventListener("click", close);
    document.getElementById("coDone").addEventListener("click", close);
    dialog.addEventListener("cancel", e => { e.preventDefault(); close(); });
    dialog.addEventListener("click", e => { if (e.target === dialog) close(); });

    // La targeta de prova s'inclina una mica seguint el ratolí
    const card = document.getElementById("fakeCard");
    card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - .5) * 14}deg`);
        card.style.setProperty("--rx", `${(.5 - (e.clientY - r.top) / r.height) * 10}deg`);
    });
    card.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });

    payBtn.addEventListener("click", async () => {
        if (busy || !chosen) return;
        busy = true;
        show("processing");
        const bar = [...document.querySelectorAll("#coBar i")];
        const items = [...document.querySelectorAll("#coSteps li")];
        bar.forEach(i => i.classList.remove("on"));
        items.forEach(li => li.className = "");
        const fill = (from, to) => bar.slice(from, to).forEach((b, k) => setTimeout(() => b.classList.add("on"), k * 90));
        try {
            items[0].className = "on"; fill(0, 3); await wait(800);
            items[0].className = "ok"; items[1].className = "on"; fill(3, 7); await wait(900);
            items[1].className = "ok"; items[2].className = "on";
            const before = user.ects;
            const [receipt] = await Promise.all([
                request(userPath + "/ects", "POST", { packId: chosen.id }),
                wait(600)
            ]);
            fill(7, 10); await wait(350);
            items[2].className = "ok";
            user = receipt.user;
            document.getElementById("coPlus").textContent = "+" + formatNumber(receipt.ectsAfegits);
            document.getElementById("coReceipt").textContent = receipt.rebut;
            document.getElementById("coPaid").textContent = formatEur(receipt.paquet.preuCentims);
            document.getElementById("coNew").textContent = formatNumber(user.ects) + " ECTS";
            await wait(250);
            show("done");
            busy = false;
            pending = [before, user.ects];
            setPlayer(user);
            toast("COMPRA SIMULADA", `+${formatNumber(user.ects - before)} ECTS al teu compte`);
        } catch (error) {
            busy = false;
            dialog.close();
            showStatus(error.message, true);
        }
    });

    function celebrate(before, after) {
        animateNumber(balance, before, after, 900);
        showDelta(delta, after - before);
        flyCoins();
    }

    // Monedes que volen fins al saldo de la capçalera
    function flyCoins() {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const chip = document.querySelector(".chip-link");
        const from = balance.getBoundingClientRect();
        const to = (chip || balance).getBoundingClientRect();
        const tx = to.left + to.width / 2, ty = to.top + to.height / 2;
        for (let i = 0; i < 14; i++) {
            const c = el("span", { class: "fly-coin" });
            const sx = from.left + from.width / 2 + (Math.random() - .5) * 120;
            const sy = from.top + from.height / 2 + (Math.random() - .5) * 40;
            c.style.left = sx + "px"; c.style.top = sy + "px";
            document.body.append(c);
            const mx = (sx + tx) / 2 + (Math.random() - .5) * 200, my = Math.min(sy, ty) - 80 - Math.random() * 120;
            c.animate([
                { transform: "translate(0,0) scale(.4)", opacity: 0 },
                { transform: `translate(${mx - sx}px, ${my - sy}px) scale(1.1)`, opacity: 1, offset: .45 },
                { transform: `translate(${tx - sx}px, ${ty - sy}px) scale(.5)`, opacity: .9 }
            ], { duration: 900 + i * 45, easing: "cubic-bezier(.5,0,.3,1)", delay: i * 35, fill: "forwards" })
                .finished.then(() => {
                    c.remove();
                    if (chip) { chip.classList.remove("bump"); void chip.offsetWidth; chip.classList.add("bump"); }
                });
        }
    }

    runAction(async () => {
        [user, packs] = await Promise.all([request(userPath), request("ects/packs")]);
        setPlayer(user);
        balance.textContent = formatNumber(user.ects);
        grid.replaceChildren(...packs.map((p, i) => packCard(p, i, open)));
        const fromHash = packs.find(p => "#" + p.id === location.hash);
        if (fromHash) open(fromHash);
    });
}

initEcts();
