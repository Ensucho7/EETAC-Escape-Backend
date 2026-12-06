"use strict";

function initRanking(table) {
    if (!userId) {
        location.replace("index.html");
        return;
    }

    runAction(async () => {
        const games = await request("ranking");
        games.forEach((game, index) => {
            addRow(table, [index + 1, game.userId, game.puntuacio, game.tempsEmprat]);
        });
        showStatus(games.length ? "" : "Todavía no hay partidas en la clasificación.");
    });
}

initRanking(document.getElementById("ranking"));
