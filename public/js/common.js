"use strict";

const api = "/dsaApp/";
const sessionKey = "eetacEscape.userId";
const userId = sessionStorage.getItem(sessionKey);
const userPath = "users/" + encodeURIComponent(userId);
const status = document.getElementById("status");

async function request(path, method = "GET", data) {
    const options = { method };
    if (data !== undefined) {
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify(data);
    }

    let response;
    try {
        response = await fetch(api + path, options);
    } catch {
        throw new Error("No s'ha pogut connectar amb el servidor.");
    }

    const type = response.headers.get("Content-Type") || "";
    const body = type.includes("application/json") ? await response.json() : null;
    if (!response.ok) {
        throw new Error(body?.error || "Error del servidor (" + response.status + ").");
    }
    return body;
}

function showStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("text-danger", isError);
}

async function runAction(action, controls = []) {
    controls.forEach(control => { control.disabled = true; });
    showStatus("Carregant…");
    try {
        await action();
    } catch (error) {
        showStatus(error.message, true);
    } finally {
        controls.forEach(control => { control.disabled = false; });
    }
}

function initSessionLink() {
    const link = document.getElementById("sessionLink");
    if (!link || !userId) return;

    link.textContent = "Tanca la sessió";
    link.addEventListener("click", () => sessionStorage.removeItem(sessionKey));
}

function addRow(table, values) {
    const row = table.tBodies[0].insertRow();
    for (const value of values) {
        row.insertCell().textContent = value;
    }
    return row;
}

function addItemAction(row, label, name, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-sm btn-outline-primary";
    button.textContent = label;
    button.setAttribute("aria-label", label + " " + name);
    button.disabled = !userId;
    if (userId) button.addEventListener("click", action);
    row.insertCell().append(button);
}

initSessionLink();
