"use strict";

function initShop(grid) {
    if (!requireSession()) return;
    const balance = document.getElementById("balance");
    const delta = document.getElementById("delta");
    let user;

    function card(item) {
        const c = el("article", { class: "card selectable" },
            `<span class="corners" aria-hidden="true"></span><div class="art">${artFor(item.id)}</div>
             <div class="stack" style="gap:8px"><h2 class="display-s"></h2><p class="small muted"></p></div>
             <div class="foot"><span class="price"><span class="number">${formatNumber(item.preu)}</span><span class="label">ECTS</span></span></div>`);
        c.querySelector("h2").textContent = itemName(item);
        c.querySelector("p").textContent = itemDescription(item);
        const buy = el("button", { class: "btn btn-primary", type: "button", "aria-label": `Comprar ${itemName(item)}` });
        buy.textContent = "Comprar";
        buy.addEventListener("click", () => runAction(async () => {
            if (user.ects < item.preu) throw new Error(`No tens prou ECTS per a ${itemName(item)}.`);
            await request(userPath + "/inventory", "POST", { itemId: item.id, quantitat: 1 });
            const before = user.ects;
            user = await request(userPath);
            animateNumber(balance, before, user.ects);
            showDelta(delta, user.ects - before);
            setPlayer(user);
            toast("OBJECTE COMPRAT", `${itemName(item)} · a l'inventari`);
            showStatus("");
        }, grid.querySelectorAll("button")));
        c.querySelector(".foot").append(buy);
        return c;
    }

    runAction(async () => {
        const [u, items] = await Promise.all([request(userPath), request("items")]);
        user = u;
        setPlayer(user);
        balance.textContent = formatNumber(user.ects);
        grid.replaceChildren(...items.map(card));
        if (!items.length) grid.replaceChildren(el("p", { class: "empty", text: "No hi ha objectes a la botiga." }));
    });
}

initShop(document.getElementById("shopItems"));
