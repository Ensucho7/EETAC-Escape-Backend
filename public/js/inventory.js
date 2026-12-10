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
            addItemAction(row, "Retorna", entry.itemId, () => {
                runAction(async () => {
                    await request(inventoryPath + "/" + encodeURIComponent(entry.itemId), "DELETE");
                    try {
                        await renderInventory();
                        showStatus("Objecte retornat.");
                    } catch {
                        table.tBodies[0].replaceChildren();
                        showStatus("Objecte retornat. Recarrega la pàgina per veure l'inventari.", true);
                    }
                }, table.querySelectorAll("button"));
            });
        }
        showStatus(entries.length ? "" : "Encara no tens objectes.");
    }

    runAction(renderInventory);
}

initInventory(document.getElementById("inventoryItems"));
