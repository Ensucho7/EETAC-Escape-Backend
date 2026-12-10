"use strict";

function showProfile(user) {
    document.getElementById("profileName").textContent = user.username;
    document.getElementById("profileEcts").textContent = user.ects;
    document.getElementById("currentLevel").textContent = user.nivellActual;
}

function initHome(form) {
    if (!userId) {
        location.replace("index.html");
        return;
    }

    const level = form.elements.level;
    const fieldset = form.querySelector("fieldset");
    runAction(async () => {
        const [user, levels] = await Promise.all([request(userPath), request("levels")]);
        showProfile(user);
        levels.sort((a, b) => a.ordre - b.ordre);
        for (const entry of levels) {
            level.add(new Option(entry.ordre + " · " + entry.nom, entry.ordre));
        }
        level.value = String(user.nivellActual);
        fieldset.disabled = levels.length === 0;
        showStatus(levels.length ? "" : "No hi ha nivells disponibles.");
    });

    form.addEventListener("submit", event => {
        event.preventDefault();
        runAction(async () => {
            const user = await request(userPath + "/level", "PUT", { ordre: Number(level.value) });
            showProfile(user);
            showStatus("Nivell actualitzat.");
        }, [fieldset]);
    });
}

initHome(document.getElementById("levelForm"));
