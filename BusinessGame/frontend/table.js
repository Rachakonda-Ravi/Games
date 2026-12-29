import { deedCard } from "./deeds.js";
import { route, stages, colours } from "../backend/board.js";
import {
  actor,
  current,
  act,
  live,
  owned,
  deed,
  worth,
  sum,
  rent,
  linked,
  cost,
  canBuild,
  resale,
  capacity,
  eligible,
  recoverable,
  money,
} from "../backend/gameplay.js";
import { activeMortgages } from "../backend/mortgage.js";
import { decision } from "../backend/ai.js";
import { icon, temple } from "./art.js";
import {
  $,
  prefs,
  read,
  save,
  esc,
  modal,
  configure,
  ask,
  sound,
} from "./common.js";
const s =
  JSON.parse(sessionStorage.getItem("business.active")) || read("match");
if (!s) location.replace("../BusinessGame.html");
let timer,
  reminder,
  locked = false,
  lastPosition = "";
const name = (p) => esc(p.name);
const count = (p) => activeMortgages(s.deeds, p.id);
const btn = (action, label, ok = true, id = "") =>
  '<button data-do="' +
  action +
  '" data-id="' +
  id +
  '" ' +
  (ok ? "" : "disabled") +
  ">" +
  label +
  "</button>";
const loan = (d) =>
  d.mortgageBalance ? " · Debt " + money(d.mortgageBalance) : "";
const level = (d) => (d.group ? stages[d.paid.length] : "Service");
function store() {
  sessionStorage.setItem("business.active", JSON.stringify(s));
  if (prefs.auto === "On") save("match", s);
}
function run(...args) {
  const human = !actor(s).ai;
  if (locked || !act(s, ...args)) return;
  locked = human;
  clearTimeout(timer);
  sound();
  store();
  if ($("modal").open) $("modal").close();
  render();
  if (human) setTimeout(() => (locked = false), 230);
}
function inspect(id) {
  const d = deed(s, id),
    p = actor(s),
    owner = s.players.find((x) => x.id === d?.ownerId);
  if (!d) {
    $("rules").click();
    const target = route[id];
    if (target === "Chance" || target === "Community Chest") {
      const panel = [...$("content").querySelectorAll(".rule")].find(
        (card) => card.querySelector("h3").textContent === target,
      );
      if (panel) {
        panel.classList.add("targetRule");
        panel.tabIndex = -1;
        panel.focus({ preventScroll: true });
        const dialog = $("modal");
        dialog.scrollTop =
          panel.getBoundingClientRect().top -
          dialog.getBoundingClientRect().top -
          dialog.querySelector(".line").offsetHeight -
          12;
      }
    }
    return;
  }
  const manage = owner === p && !p.ai && ["manage", "debt"].includes(s.phase);
  const buyers = live(s).filter((x) => eligible(s, x, d) && x.cash >= 100);
  const price = cost(s, d);
  modal(
    d.name,
    `${deedCard(s, d, owner ? name(owner) : "Available")}${
      manage
        ? `<h3>Active mortgages · ${count(p)} / 3</h3><div class="actions">
 ${d.mortgageBalance ? (s.rules.early ? btn("repay", "Repay " + money(d.mortgageBalance), p.cash >= d.mortgageBalance, id) : "") : btn("mortgage", capacity(s, p) ? "Mortgage +" + money(d.mortgageValue) : "Limit reached · clear a mortgage", capacity(s, p), id)}
 ${d.group && d.paid.length < 4 ? btn("build", stages[d.paid.length + 1] + " · " + (isFinite(price) ? money(price) : "Blocked"), canBuild(s, p, d), id) : ""}
 ${d.paid.length ? btn("sell", "Sell level +" + money(resale(s, d)), true, id) : ""}
 ${s.phase === "debt" ? btn("auction", "Auction", buyers.length && !s.failed.includes(id), id) : ""}</div>
 ${buyers.length ? '<details><summary>Trade for cash</summary><select aria-label="Buyer" id="buyer">' + buyers.map((x) => '<option value="' + x.id + '">' + name(x) + " · " + money(x.cash) + "</option>").join("") + '</select><input id="price" aria-label="Trade price" type="number" min="100" step="100" value="' + d.price + '">' + btn("trade", "Offer deed", true, id) + "</details>" : ""}`
        : ""
    }`,
  );
}
function recoveryLabel(p, d) {
  if (s.phase !== "debt" || actor(s) !== p || p.ai) return "";
  const options = [];
  if (d.paid.length) options.push("Sell level +" + money(resale(s, d)));
  if (!d.mortgageBalance && capacity(s, p))
    options.push("Mortgage +" + money(d.mortgageValue));
  if (live(s).some((x) => eligible(s, x, d) && x.cash >= 100)) {
    if (!s.failed.includes(d.id)) options.push("Auction");
    options.push("Trade");
  }
  return options.length ? " · " + options.join(" · ") : "";
}
function portfolio(p) {
  modal(
    p.name + " · " + count(p) + "/3 mortgages",
    owned(s, p)
      .map((d) =>
        btn("inspect", d.name + " · " + level(d) + loan(d) + recoveryLabel(p, d), true, d.id),
      )
      .join("") || "<p>No deeds yet.</p>",
  );
}
function controls(p) {
  const b = s.queue[0],
    a = s.auction,
    o = s.offer;
  if (s.phase === "over")
    return (
      "<small>VICTORY</small><h2>" +
      s.winners.map(esc).join(" & ") +
      '</h2><a href="../BusinessGame.html">New game →</a>'
    );
  let text = "",
    buttons = "";
  if (s.phase === "roll") {
    if (p.jail) {
      text = "Jail · " + p.tries + " failed attempts";
      buttons = btn("bail", "Pay " + money(p.jail), p.cash >= p.jail);
    }
    buttons += btn("roll", p.jail ? "Try doubles" : "Roll dice");
  } else if (s.phase === "buy") {
    const d = deed(s, b.buy);
    text = d.name + " · " + money(d.price);
    buttons =
      btn("buy", "Buy", p.cash >= d.price) +
      btn("decline", "Decline") +
      btn("inspect", "Card", true, d.id);
  } else if (s.phase === "manage") {
    text = route[p.pos] + (p.jail ? " · Detained" : "");
    buttons =
      btn("end", s.again ? "Take extra turn" : "End turn") +
      btn("assets", "Manage deeds", owned(s, p).length);
  } else if (s.phase === "debt") {
    text = b.reason + " · Need " + money(b.amount - p.cash) + " more";
    buttons =
      (owned(s, p).length ? btn("assets", "Raise cash") : "") +
      (!recoverable(s, p) ? btn("bankrupt", "Declare bankruptcy") : "");
  } else {
    const d = deed(s, (a || o).id);
    text =
      (a ? "Auction · " : "Offer · ") +
      d.name +
      " · " +
      level(d) +
      loan(d) +
      " · " +
      money((a || o).price);
    buttons =
      (a
        ? btn("bid", "Bid " + money(a.price + 100), p.cash >= a.price + 100) +
          btn("pass", "Pass")
        : btn("accept", "Accept") + btn("reject", "Reject")) +
      btn("inspect", "Card", true, d.id);
  }
  return (
    "<small>ROUND " +
    s.round +
    (s.rules.rounds ? " / " + s.rules.rounds : "") +
    "</small><h2>" +
    name(p) +
    (p.ai ? " · AI" : "") +
    "</h2>" +
    text +
    '<div class="actions">' +
    (p.ai ? "Thinking…" : buttons) +
    '</div><span id="clock"></span><div class="receipt">' +
    (s.log.length > 1 ? esc(s.dice.join(" + ") + " · " + s.log[0]) : "") +
    "</div>"
  );
}
function render() {
  clearTimeout(timer);
  clearTimeout(reminder);
  const p = actor(s);
  $("action").innerHTML = controls(p);
  $("players").innerHTML = s.players
    .map((x) => {
      const deeds = owned(s, x);
      return `<button data-do="assets" data-id="${x.id}" class="player ${colours[x.id]} ${p === x ? "active" : ""}"><strong>${name(x)} · ${x.out ? "Out" : money(x.cash)}</strong><span>${deeds.length} ${deeds.length === 1 ? "deed" : "deeds"} · Worth ${money(worth(s, x))}</span><span>Mortgages ${count(x)}/3 · ${money(sum(deeds.map((d) => d.mortgageBalance)))}</span></button>`;
    })
    .join("");
  $("board").innerHTML =
    route
      .map((label, i) => {
        const d = deed(s, i),
          x = i <= 9 ? 1 : i <= 18 ? i - 8 : i <= 27 ? 10 : 37 - i,
          y = i <= 9 ? 10 - i : i <= 18 ? 1 : i <= 27 ? i - 17 : 10;
        const bonus = d && linked(s, d),
          owner = colours[d?.ownerId],
          n = d?.paid.length;
        const tokens = live(s)
          .filter((a) => a.pos === i)
          .map(
            (a) =>
              '<i title="' +
              name(a) +
              '" class="token ' +
              colours[a.id] +
              '">' +
              colours[a.id][0] +
              "</i>",
          )
          .join("");
        const short =
          {
            2: "Water",
            3: "Rail",
            4: "Ahm.",
            5: "Tax",
            11: "Chd.",
            12: "Power",
            13: "Bus",
            15: "Amr.",
            16: "Chest",
            17: "Srin.",
            23: "Darj.",
            24: "Air",
            25: "Calc.",
            26: "Hyd.",
            28: "Chen.",
            29: "Chest",
            30: "Blr.",
            31: "Tax",
            34: "Boat",
          }[i] || label;
        const mark = n
          ? '<em class="stage' + n + '">' + icon(n) + "</em>"
          : d?.icon
            ? icon(bonus ? deed(s, d.pair).icon : d.icon)
            : "";
        return `<button aria-label="${label} ${d ? money(owner ? rent(s, d) : d.price) : ""} ${owner || ""} ${d ? loan(d) : ""}" class="tile ${owner || ""} ${bonus ? "glow" : ""} ${i % 9 ? "" : "corner"} ${current(s).pos === i ? "here" : ""}" style="grid-area:${y}/${x}" data-do="inspect" data-id="${i}">
 <i class="stripe ${d?.group || ""}"></i>${mark}<b class="long">${label}</b><b class="short">${short}</b>
 <span>${d ? money(owner ? rent(s, d) : d.price) : i === 0 ? "↑ " + money(s.rules.start) : i % 9 === 0 ? "◆" : label === "Chance" ? "?" : label === "Community Chest" ? "✦" : icon("bank")}</span>
 ${d?.mortgageBalance ? "<small>◆ " + money(d.mortgageBalance) + "</small>" : ""}
 <div class="tokens">${tokens}</div></button>`;
      })
      .join("") +
    `<div class="centre">${temple}<h1>Business <i>Game</i></h1><div class="dice">${s.dice.map((n) => "⚀⚁⚂⚃⚄⚅"[n - 1]).join(" ")}</div><b>${esc(s.log[0])}</b><span>${esc(s.log[1] || "")}</span>${s.variant ? "<span>" + route[s.variant.id] + " · " + (s.variant.hotel ? "Hotel" : "House") + " · " + s.rules.variant + "</span>" : ""}</div>`;
  const position = current(s).id + "-" + current(s).pos;
  if (position !== lastPosition) {
    lastPosition = position;
    const tile = document.querySelector(".here"),
      pan = tile.closest(".pan");
    const a = tile.getBoundingClientRect(),
      b = pan.getBoundingClientRect();
    pan.scrollBy({
      left: a.left - b.left + (a.width - pan.clientWidth) / 2,
      top: a.top - b.top + (a.height - pan.clientHeight) / 2,
      behavior:
        prefs.speed === "Reduced" ||
        matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "instant"
          : "smooth",
    });
  }
  if (s.phase === "over" || $("modal").open) return;
  if (p.ai)
    timer = setTimeout(
      () => run(...decision(s, prefs.difficulty)),
      prefs.speed === "Fast" ? 330 : 780,
    );
  else if (s.rules.turnTime)
    reminder = setTimeout(() => {
      if ($("clock"))
        $("clock").textContent =
          "Time reminder · " + s.rules.turnTime + " seconds";
    }, s.rules.turnTime * 1000);
}
document.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-do]");
  if (
    !el ||
    !el.isConnected ||
    (locked && !["inspect", "assets"].includes(el.dataset.do))
  )
    return;
  const a = el.dataset.do,
    id = +el.dataset.id;
  if (a === "inspect") {
    locked = false;
    return inspect(id);
  }
  if (a === "assets")
    return portfolio(
      el.dataset.id === "" ? actor(s) : s.players.find((x) => x.id === id),
    );
  if (actor(s).ai) return;
  let extra;
  if (a === "trade") {
    extra = { buyer: +$("buyer").value, price: +$("price").value };
    if (
      !$("price").value ||
      !$("price").checkValidity() ||
      extra.price > s.players.find((x) => x.id === extra.buyer).cash
    ) {
      const field = $("price");
      field.setCustomValidity(
        "Choose a positive price in whole hundreds within the buyer’s cash.",
      );
      field.reportValidity();
      field.oninput = () => field.setCustomValidity("");
      $("buyer").onchange = field.oninput;
      return;
    }
  }
  if (
    a === "bankrupt" ||
    (prefs.confirm === "On" &&
      [
        "buy",
        "build",
        "repay",
        "sell",
        "mortgage",
        "auction",
        "accept",
        "trade",
      ].includes(a))
  ) {
    const item = deed(
      s,
      a === "buy" ? s.queue[0].buy : a === "accept" ? s.offer.id : id,
    );
    const labels = {
      buy: "Buy",
      build: "Build",
      repay: "Repay",
      sell: "Sell level",
      mortgage: "Mortgage",
      auction: "Start auction",
      accept: "Accept trade",
      trade: "Offer deed",
      bankrupt: "Declare bankruptcy",
    };
    const details = {
      buy: money(item?.price || 0),
      trade: money(extra?.price || 0),
      accept: money(s.offer?.price || 0),
      auction: "Bidding starts at ₹100.",
      bankrupt: "You will leave the game and return your deeds to the bank.",
    };
    const detail = details[a] || el.textContent;
    if (
      !(await ask(
        labels[a] + (item ? " · " + item.name : "") + "?",
        actor(s).name + " · " + detail,
        labels[a],
      ))
    )
      return;
  }
  run(a, id, extra);
});
$("history").onclick = () =>
  modal(
    "Transaction history",
    s.log.map((x) => "<p>" + esc(x) + "</p>").join(""),
  );
$("exit").onclick = () => {
  clearTimeout(timer);
  save("match", s);
};
$("modal").onclose = render;
new MutationObserver(() => {
  if ($("modal").open) {
    clearTimeout(timer);
    clearTimeout(reminder);
  }
}).observe($("modal"), { attributes: true, attributeFilter: ["open"] });
window.addEventListener("pagehide", () => {
  clearTimeout(timer);
  clearTimeout(reminder);
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
window.addEventListener("resize", () => {
  lastPosition = "";
  if (s) render();
});
let hideTimer;
function reveal(open) {
  clearTimeout(hideTimer);
  $("tray").classList.toggle("expanded", open);
  $("handle").setAttribute("aria-expanded", String(open));
}
function fullPage(full) {
  document.body.classList.toggle("full", full);
  $("full").textContent = full ? "Exit full page" : "Full page";
  $("full").setAttribute("aria-pressed", String(full));
  reveal(false);
  save("full", full);
}
$("full").onclick = () => {
  fullPage(!document.body.classList.contains("full"));
  if (document.body.classList.contains("full"))
    $("handle").focus({ preventScroll: true });
};
$("handle").onclick = (e) =>
  reveal(
    e.pointerType === "mouse" || !$("tray").classList.contains("expanded"),
  );
$("tray").onpointerenter = (e) => {
  if (e.pointerType === "mouse") reveal(true);
};
$("tray").onpointerleave = () => {
  hideTimer = setTimeout(() => reveal(false), 400);
};
$("tray").onfocusout = (e) => {
  if (!$("tray").contains(e.relatedTarget)) reveal(false);
};
document.addEventListener("pointerdown", (e) => {
  if (!$("tray").contains(e.target)) reveal(false);
});
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    !$("modal").open &&
    $("tray").classList.contains("expanded")
  ) {
    reveal(false);
    $("handle").focus();
  }
});
fullPage(read("full") !== false);
if (s) {
  configure(() => s.rules, render);
  render();
}
