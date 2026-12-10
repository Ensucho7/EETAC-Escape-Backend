"use strict";

function initInventory(list) {
    if (!requireSession()) return;
    const inventoryPath = userPath + "/inventory";
    const frags = [["FRAG_MV", "MV"], ["FRAG_CESA", "CESA"], ["FRAG_INFO", "INFO"], ["FRAG_ERM", "ERM"], ["FRAG_ER", "ER"]];

    async function render() {
        const [user, entries, items] = await Promise.all([request(userPath), request(inventoryPath), request("items")]);
        setPlayer(user);
        const owned = new Map(entries.filter(e => e.quantitat > 0).map(e => [e.itemId, e.quantitat]));

        const got = frags.filter(([id]) => owned.has(id)).length;
        document.getElementById("slots").replaceChildren(...frags.map(([id, code]) => {
            const has = owned.has(id);
            const s = el("div", { class: "slot" + (has ? " got" : "") }, `${stationSvg(code)}<span class="label"></span>`);
            s.querySelector(".label").textContent = code;
            s.setAttribute("aria-label", `Fragment de ${levelNames[code]}: ${has ? "obtingut" : "pendent"}`);
            return s;
        }));
        const note = el("span", { class: "small muted", text: got === 5 ? "Ja pots obrir EG." : `${got}/5 · Reuneix-los tots per obrir EG` });
        document.getElementById("fragProgress").replaceChildren(segBar(5, got), note);

        const byId = new Map(items.map(i => [i.id, i]));
        const objects = [...owned].filter(([id]) => !id.startsWith("FRAG_"));
        if (!objects.length) {
            list.replaceChildren(el("p", { class: "empty" }, 'Encara no tens objectes. <a class="accent-text" href="shop.html">Passa per la botiga →</a>'));
            return;
        }
        list.replaceChildren(...objects.map(([id, qty]) => {
            const item = byId.get(id) || { id, nom: id };
            const row = el("div", { class: "item-row" },
                `<div class="art">${artFor(id)}</div><div class="grow"><strong></strong><p class="small muted"></p></div><span class="chip plain"></span>`);
            row.querySelector("strong").textContent = itemName(item);
            row.querySelector("p").textContent = itemDescription(item);
            row.querySelector(".chip").textContent = `× ${qty}`;
            const back = el("button", { class: "btn btn-ghost", type: "button", "aria-label": `Retorna ${itemName(item)}` });
            back.textContent = item.preu ? `Retorna · +${item.preu} ECTS` : "Retorna";
            back.addEventListener("click", () => runAction(async () => {
                await request(inventoryPath + "/" + encodeURIComponent(id), "DELETE");
                await render();
                showStatus(`${itemName(item)} retornat.`);
            }, list.querySelectorAll("button")));
            row.append(back);
            return row;
        }));
    }

    runAction(render);
}

initInventory(document.getElementById("inventoryItems"));
