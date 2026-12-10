"use strict";

function initAccount(form) {
    form.addEventListener("submit", event => {
        event.preventDefault();
        const username = form.elements.username.value.trim();
        const password = form.elements.password.value;
        if (!username || !password) {
            showStatus("Introdueix l'usuari i la contrasenya.", true);
            return;
        }

        const registering = event.submitter?.value === "register";
        const data = registering
            ? { username, password, email: form.elements.email.value.trim() }
            : { username, password };
        runAction(async () => {
            const user = await request(registering ? "users" : "sessions", "POST", data);
            if (!user?.id) throw new Error("No s'ha pogut iniciar la sessió.");
            sessionStorage.setItem(sessionKey, user.id);
            location.assign("home.html");
        }, [form.querySelector("fieldset")]);
    });
}

initAccount(document.getElementById("accountForm"));
