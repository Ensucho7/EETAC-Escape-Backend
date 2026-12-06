"use strict";

function initInventory(table) {
    if (!userId) {
        location.replace("index.html");
        return;
    }

    const inventoryPath = userPath + "/inventory";
    async function renderInventory() {
        const entries = await request(inventoryPath);
        table.tBodies[0].replaceChildren();
        for (const entry of entries) {
            const row = addRow(table, [entry.itemId, entry.quantitat]);
            addItemAction(row, "Devolver", entry.itemId, () => {
                runAction(async () => {
                    await request(inventoryPath + "/" + encodeURIComponent(entry.itemId), "DELETE");
                    try {
                        await renderInventory();
                        showStatus("Objeto devuelto.");
                    } catch {
                        table.tBodies[0].replaceChildren();
                        showStatus("Objeto devuelto. Recarga la página para ver el inventario.", true);
                    }
                }, table.querySelectorAll("button"));
            });
        }
        showStatus(entries.length ? "" : "Todavía no tienes objetos.");
    }

    runAction(renderInventory);
}

initInventory(document.getElementById("inventoryItems"));
