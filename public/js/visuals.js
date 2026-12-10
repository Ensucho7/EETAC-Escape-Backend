"use strict";

function illustrationFor(value) {
  const name = value.toLocaleUpperCase();
  if (name.includes("CAFE") || name.includes("CAFÉ")) return "cafe";
  if (name.includes("CASC")) return "casc";
  if (name.includes("PISTA") || name.includes("PISTE")) return "pista";
  return "fragment";
}

for (const table of document.querySelectorAll(".catalog")) {
  const body = table.tBodies[0];
  const decorate = () => {
    for (const row of body.rows) {
      const cell = row.cells[0];
      if (!cell || cell.querySelector("img")) continue;
      const image = document.createElement("img");
      image.src = "assets/" + illustrationFor(cell.textContent) + ".png";
      image.alt = "";
      image.className = "item-illustration";
      cell.prepend(image);
    }
  };
  new MutationObserver(decorate).observe(body, { childList: true });
  decorate();
}

const rankingTable = document.getElementById("ranking");
const podium = document.getElementById("podium");
if (rankingTable && podium) {
  const showPodium = () => {
    podium.replaceChildren();
    const leaders = Array.from(rankingTable.tBodies[0].rows).slice(0, 3);
    podium.hidden = leaders.length === 0;
    for (const [index, row] of leaders.entries()) {
      const card = document.createElement("article");
      card.className = "podium-card";
      const medal = document.createElement("span");
      medal.className = "medal";
      medal.textContent = ["★", "✦", "✧"][index] + " " + (index + 1);
      const player = document.createElement("h2");
      player.textContent = row.cells[1].textContent;
      const score = document.createElement("strong");
      score.textContent = row.cells[2].textContent + " pts";
      const time = document.createElement("p");
      time.textContent = row.cells[3].textContent + " segons";
      card.append(medal, player, score, time);
      podium.append(card);
    }
  };
  new MutationObserver(showPodium).observe(rankingTable.tBodies[0], {
    childList: true,
  });
  showPodium();
}
