import { create, defaults } from "../backend/gameplay.js";
import { colours } from "../backend/board.js";
import { temple } from "./art.js";
import {
  $,
  configure,
  ask,
  prefs,
  apply,
  themes,
  read,
  save,
  edit,
  options,
  display,
  select,
  esc,
} from "./common.js";
const seats =
  read("seats") ||
  colours.map((c, id) => ({ id, name: "Player " + (id + 1), ai: id > 0 }));
let count = read("count") || 2,
  rules = { ...defaults };
$("art").innerHTML = temple;
function render() {
  document.querySelectorAll("[data-mode]").forEach((b) => {
    b.setAttribute("aria-pressed", String(prefs.mode === b.dataset.mode));
    b.onclick = () => {
      prefs.mode = b.dataset.mode;
      apply();
      render();
    };
  });
  $("themes").innerHTML = themes
    .map(
      (t) =>
        '<button aria-pressed="' + (prefs.theme === t) + '">' + t + "</button>",
    )
    .join("");
  $("themes")
    .querySelectorAll("button")
    .forEach(
      (b) =>
        (b.onclick = () => {
          prefs.theme = b.textContent;
          apply();
          render();
        }),
    );
  $("count").innerHTML = [2, 3, 4]
    .map(
      (n) => '<button aria-pressed="' + (n === count) + '">' + n + "</button>",
    )
    .join("");
  $("count")
    .querySelectorAll("button")
    .forEach(
      (b) =>
        (b.onclick = () => {
          count = +b.textContent;
          render();
        }),
    );
  while ($("seats").children.length > count)
    $("seats").lastElementChild.remove();
  seats.slice(0, count).forEach((p, i) => {
    const existing = $("seats").children[i];
    if (existing) {
      existing.querySelector("i").className = "dot " + colours[p.id];
      existing.querySelector("select").selectedIndex = p.id;
      return;
    }
    const row = document.createElement("div");
    row.className = "seat";
    row.innerHTML =
      '<i class="dot ' +
      colours[p.id] +
      '"></i><input type="text" autocomplete="off" spellcheck="false" maxlength="22" aria-label="Name ' +
      (i + 1) +
      '" value="' +
      esc(p.name) +
      '">' +
      select("Colour " + (i + 1), colours, colours[p.id]) +
      select(
        "Player " + (i + 1),
        ["Human", "Local AI"],
        p.ai ? "Local AI" : "Human",
      );
    const [colour, type] = row.querySelectorAll("select");
    const field = row.querySelector("input");
    field.oninput = () => {
      p.name = field.value;
      save("seats", seats);
    };
    field.onclick = () => field.focus({ preventScroll: true });
    colour.onchange = () => {
      seats.find((x) => x.id === colour.selectedIndex).id = p.id;
      p.id = colour.selectedIndex;
      render();
    };
    type.onchange = () => (p.ai = !!type.selectedIndex);
    $("seats").append(row);
  });
  const changes = Object.keys(defaults).filter((k) => defaults[k] !== rules[k]);
  $("summary").textContent =
    changes
      .map((k) => options[k][0] + " · " + display(k, rules[k]))
      .join(" / ") ||
    "₹16,600 each · 3 mortgages per player · Last solvent wins";
}
$("preset").onchange = () => {
  rules = {
    ...defaults,
    ...[
      {},
      { cash: 15000, lap: 1, auction: 1, interest: 10, resale: 50, premium: 0 },
      { rounds: 20, builds: 2 },
      read("custom"),
    ][$("preset").selectedIndex],
  };
  render();
};
$("house").onclick = () => {
  edit(
    "Homebrew rules",
    options,
    rules,
    () => {
      $("preset").value = "Custom";
      save("custom", rules);
      render();
      warnings();
    },
    '<button id="reset">Restore Defaults</button><p>Changes save as Custom and lock when play begins.</p><p id="warning"></p>',
  );
  function warnings() {
    $("warning").textContent = [
      !rules.groups && rules.blue
        ? "Both blues has no effect with colour bonuses off."
        : "",
      !rules.doubles && rules.triple
        ? "Three doubles requires bonus rolls."
        : "",
    ].join(" ");
  }
  warnings();
  $("reset").onclick = () => {
    $("preset").selectedIndex = 0;
    $("preset").onchange();
    $("modal").close();
  };
};
const target = "BusinessGame/BusinessGame.html";
$("resume").hidden = !read("match");
$("resume").onclick = () => {
  sessionStorage.removeItem("business.active");
  location.href = target;
};
$("start").onclick = async () => {
  try {
    const players = seats
      .slice(0, count)
      .map((p, i) => ({ ...p, name: p.name.trim() || "Player " + (i + 1) }));
    const match = create(players, rules);
    if (
      read("match") &&
      prefs.auto === "On" &&
      !(await ask(
        "Start a new table?",
        "This will replace your saved game.",
        "Start new game",
      ))
    )
      return;
    save("seats", seats);
    save("count", count);
    sessionStorage.setItem("business.active", JSON.stringify(match));
    if (prefs.auto === "On") save("match", match);
    location.href = target;
  } catch (e) {
    $("error").textContent = e.message;
  }
};
configure(() => rules, render);
render();
