"use strict";

/* Només deixem tornar a pàgines de la mateixa web (evita redireccions a llocs externs) */
function nextPage() {
    const next = new URLSearchParams(location.search).get("next") || "";
    return /^[a-z]+\.html(#[\w-]*)?$/.test(next) ? next : "home.html";
}

function initAccount(form) {
    if (userId) {
        location.replace(nextPage());
        return;
    }
    document.getElementById("brand").insertAdjacentHTML("afterbegin", logo);

    let mode = "login";
    const copy = {
        login: ["Hola de nou", "Entra amb el teu usuari del joc.", "Entra", "current-password"],
        register: ["Comença la carrera", "Crea un usuari. Començaràs amb ECTS per a la botiga.", "Crea el compte", "new-password"]
    };
    const tabs = form.querySelectorAll("[data-mode]");
    tabs.forEach(tab => tab.addEventListener("click", () => {
        mode = tab.dataset.mode;
        tabs.forEach(t => t.setAttribute("aria-pressed", String(t === tab)));
        const [title, lead, label, ac] = copy[mode];
        document.getElementById("formTitle").textContent = title;
        document.getElementById("formLead").textContent = lead;
        document.getElementById("submitBtn").firstChild.textContent = label + " ";
        document.getElementById("emailField").hidden = mode !== "register";
        form.elements.password.autocomplete = ac;
        showStatus("");
    }));

    if (new URLSearchParams(location.search).get("mode") === "register") {
        form.querySelector('[data-mode="register"]').click();
    }

    form.addEventListener("submit", event => {
        event.preventDefault();
        const username = form.elements.username.value.trim();
        const password = form.elements.password.value;
        if (!username || !password) {
            showStatus("Introdueix l'usuari i la contrasenya.", true);
            return;
        }
        const registering = mode === "register";
        const data = registering
            ? { username, password, email: form.elements.email.value.trim() }
            : { username, password };
        runAction(async () => {
            showStatus(registering ? "Creant el compte…" : "Entrant…");
            const user = await request(registering ? "users" : "sessions", "POST", data);
            if (!user?.id) throw new Error("No s'ha pogut iniciar la sessió.");
            localStorage.setItem(sessionKey, user.id);
            location.assign(nextPage());
        }, [form.querySelector("fieldset"), ...tabs]);
    });
}

initAccount(document.getElementById("accountForm"));
