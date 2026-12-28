import { defaults, money } from "../backend/gameplay.js";
import { chance, chest, awards, bills } from "../backend/board.js";
import { icon } from "./art.js";
export const $ = (id) => document.getElementById(id);
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem("business.v1." + k));
  } catch {
    return null;
  }
};
export const save = (k, v) =>
  localStorage.setItem("business.v1." + k, JSON.stringify(v));
export const themes = [
  "Heritage",
  "Royal",
  "Emerald",
  "Midnight",
  "Ivory",
  "Modern",
];
const settings = {
  theme: ["Theme", ...themes],
  mode: ["Appearance", "Light", "Dark"],
  sound: ["Sound", "Wood", "Bell", "Off"],
  speed: ["Animation", "Normal", "Fast", "Reduced"],
  size: ["Pieces", "Regular", "Large", "Small"],
  zoom: ["Board", "Fit", "125%", "150%"],
  contrast: ["High contrast", "Off", "On"],
  auto: ["Autosave", "On", "Off"],
  difficulty: ["Local AI", "Balanced", "Cautious", "Bold"],
  confirm: ["Confirm spending", "On", "Off"],
};
export const options = {
  cash: ["Opening cash", 16600, 15000, 20000, 8500],
  start: ["Start bonus", 1500, 2000, 1000],
  direct: ["Landing multiplier", 1, 2],
  lap: ["First lap movement only", 0, 1],
  doubles: ["Extra roll on doubles", 1, 0],
  triple: ["Third doubles sends to Jail", 1, 0],
  builds: ["Upgrades per turn", 1, 2, 4],
  resale: ["Resale %", 75, 50, 100],
  premium: ["Hotel premium", 100, 0, 500],
  blue: ["Both blues qualify", 1, 0],
  groups: ["Colour bonuses", 1, 0],
  link: ["Service links", 1, 0],
  interest: ["Loan premium %", 0, 5, 10],
  early: ["Voluntary repayment", 1, 0],
  improve: ["Build while mortgaged", 0, 1],
  bonusLoans: ["Mortgages qualify for bonuses", 0, 1],
  income: ["Tax per deed", 100, 200, 0],
  wealth: ["Tax per level", 100, 200, 0],
  club: ["Club per opponent", 100, 200, 0],
  rest: ["Rest House per opponent", 100, 200, 0],
  jail: ["Jail release", 100, 300, 500],
  sent: ["Sent to Jail release", 500, 300, 100],
  variant: ["Missing construction price", "Off", "Free", "Blocked"],
  rounds: ["Round limit", 0, 10, 20, 30],
  reverse: ["Reverse Start bonus", 1, 0],
  auction: ["Auction declined deeds", 0, 1],
  turnTime: ["Turn reminder in seconds", 0, 30, 60, 90],
};
export const prefs = {
  ...Object.fromEntries(Object.entries(settings).map(([k, v]) => [k, v[1]])),
  ...read("prefs"),
};
export function apply() {
  document.body.dataset.mode = prefs.mode;
  document.body.dataset.theme = prefs.theme;
  document.body.dataset.contrast = prefs.contrast;
  document.body.dataset.speed = prefs.speed;
  document.body.style.setProperty(
    "--piece",
    { Regular: 1, Small: 0.8, Large: 1.2 }[prefs.size],
  );
  document.body.style.setProperty(
    "--zoom",
    prefs.zoom === "Fit" ? 1 : parseInt(prefs.zoom) / 100,
  );
  save("prefs", prefs);
}
export function modal(title, html) {
  $("title").textContent = title;
  $("content").innerHTML = html;
  if (!$("modal").open) $("modal").showModal();
  $("modal").scrollTop = 0;
}
$("close").onclick = () => $("modal").close();
export function select(label, values, value) {
  return (
    '<select aria-label="' +
    label +
    '">' +
    values
      .map(
        (x) =>
          "<option " +
          (value === x ? "selected" : "") +
          ">" +
          esc(x) +
          "</option>",
      )
      .join("") +
    "</select>"
  );
}
const toggle = (k) =>
  [
    "lap",
    "doubles",
    "triple",
    "blue",
    "groups",
    "link",
    "early",
    "improve",
    "bonusLoans",
    "reverse",
    "auction",
  ].includes(k);
export const display = (k, v) =>
  [
    "cash",
    "start",
    "premium",
    "income",
    "wealth",
    "club",
    "rest",
    "jail",
    "sent",
  ].includes(k)
    ? money(v)
    : toggle(k)
      ? v
        ? "Yes"
        : "No"
      : v === 0 && ["rounds", "turnTime"].includes(k)
        ? "Off"
        : String(v);
const sections = [
  ["Appearance", "theme mode contrast"],
  ["Board and sound", "size zoom speed sound"],
  ["Game preferences", "difficulty confirm auto"],
];
const homebrew = [
  ["Money and Start", "cash start direct reverse"],
  ["Turns and victory", "lap doubles triple rounds turnTime"],
  ["Building", "builds premium resale variant"],
  ["Rent and auctions", "groups blue link auction"],
  ["Mortgages", "interest early improve bonusLoans"],
  ["Taxes and corners", "income wealth club rest jail sent"],
];
export function edit(title, spec, obj, onchange, note = "") {
  const groups = spec === settings ? sections : homebrew;
  const cards = groups
    .map(([heading, keys], i) => {
      const controls = keys
        .split(" ")
        .map((k) => {
          const [label, ...values] = spec[k];
          return (
            '<label data-setting="' +
            k +
            '"><span>' +
            label +
            "</span>" +
            select(
              label,
              values.map((x) => display(k, x)),
              display(k, obj[k]),
            ) +
            "</label>"
          );
        })
        .join("");
      return (
        '<section class="menuGroup"><h3><span>' +
        icon(["bank", 1, 2, 3, 4, "book"][i]) +
        "</span>" +
        heading +
        "</h3>" +
        controls +
        (keys.includes("variant")
          ? "<p>Free or blocked prices affect one city in half of games, for all three house steps or just the hotel.</p>"
          : "") +
        "</section>"
      );
    })
    .join("");
  modal(
    title,
    '<div class="menuIntro">' +
      note +
      '</div><div class="menuGrid">' +
      cards +
      "</div>",
  );
  $("content")
    .querySelectorAll("[data-setting]")
    .forEach((row) => {
      const k = row.dataset.setting,
        el = row.querySelector("select");
      el.onchange = () => {
        obj[k] = spec[k][el.selectedIndex + 1];
        onchange();
      };
    });
}
export function configure(getRules, refresh) {
  apply();
  $("settings").onclick = () =>
    edit("Settings", settings, prefs, () => {
      apply();
      refresh();
    });
  $("rules").innerHTML = icon("book") + " Rules";
  $("rules").onclick = () => {
    const r = getRules();
    const card = (title, body) =>
      '<article class="rule"><h3>' + title + "</h3>" + body + "</article>";
    const events = (names, values) =>
      names
        .map(
          (x, i) =>
            '<div class="event"><b>' +
            (i + 2) +
            "</b><span>" +
            x +
            " " +
            (values[i]
              ? money(values[i]) + (names === chance && i === 0 ? " each" : "")
              : names === chest && i === 7
                ? "· ₹100 per non-hotel level, ₹500 per hotel"
                : "") +
            "</span></div>",
        )
        .join("");
    const cards = [
      card(
        "At the table",
        `<p>Start with <strong>${money(r.cash)}</strong> each. Play in order from Green to Blue, Red and Gold, skipping absent colours.</p><p>Roll two dice. Follow the arrow toward Mumbai. Buy an available deed or decline. ${r.auction ? "Declined deeds go to auction." : "Declined deeds remain available."} Manage your assets after settlement.</p>`,
      ),
      card(
        "Start and doubles",
        `<p>Collect ${money(r.start)} ${r.direct === 1 ? "when crossing or landing on Start" : "per crossing or " + money(r.start * r.direct) + " for a direct landing"}. ${r.lap ? "Only movement and the Start bonus apply on the first lap." : ""}</p><p>${r.doubles ? "Doubles earn another roll. " + (r.triple ? "Three in a row send you to Jail." : "") : "Roll once each turn."} An extra roll never resets the construction limit.</p>`,
      ),
      card(
        "Mortgages",
        `<strong class="badge">3 active per player</strong><p>Borrow once per deed. Keep all buildings. ${r.interest ? "Add a one-time " + r.interest + "% premium rounded up to ₹100." : "Loans are interest-free."}</p><p>Rent clears the debt first. Only the surplus reaches you. ${r.early ? "You may repay the balance early." : ""} Clearing a loan frees a slot immediately. Trades and auctions respect the same limit.</p>`,
      ),
      card(
        "Rent and colour groups",
        `<p>Opponents pay rent automatically. ${r.groups ? "Three bare sites of one colour" + (r.blue ? " or both blue sites" : "") + " earn double rent. Look for a golden glow." : "Colour bonuses are off."} Developed cities earn their current printed rent.</p><p>Mortgaged properties ${r.bonusLoans ? "can" : "cannot"} qualify for bonuses.</p>`,
      ),
      card(
        "Construction",
        `<p>Site → Office → Bungalow → Godown → Hotel</p><p>Buy up to ${r.builds} ${r.builds === 1 ? "upgrade" : "upgrades"} per turn. Each of the first three costs the house price. The hotel adds ${money(r.premium)} to that price. ${r.improve ? "Mortgaged cities can be improved." : "Clear the mortgage before building."}</p><p>Sell one level at a time for ${r.resale}% of its paid cost, rounded up to ₹100. Free steps return nothing.</p>${r.variant === "Off" ? "" : "<p>Missing price · " + r.variant + ". Half of matches affect one city’s house steps or hotel.</p>"}`,
      ),
      card(
        "Services",
        `<p>Railway + Bus Service<br>Air India + Water Works<br>Motor Boat + Electric Company</p><p>Motor Boat earns ₹200 × roll. Electric Company earns ₹100 × roll. ${r.link ? "A qualifying pair doubles both rents. Each tile shows its partner." : "Pair bonuses are off."} Services cannot be developed.</p>`,
      ),
      card(
        "Tax and corners",
        `<p>Pay ${money(r.income)} per deed for Income Tax and ${money(r.wealth)} per development level for Wealth Tax.</p><p>At Club, pay each opponent ${money(r.club)}. At Rest House, collect ${money(r.rest)} from each. Event visits also settle. Only an event makes you miss a turn here.</p>`,
      ),
      card(
        "Jail and forced moves",
        `<p>Pay ${money(r.jail)} before a later roll, or ${money(r.sent)} if sent to Jail. Alternatively try doubles. Move on doubles or your third failed attempt without a bonus roll.</p><p>Take the shortest route, clockwise on ties. Reverse crossings ${r.reverse ? "also pay" : "do not pay"}. On Chance 9 settle Mumbai first, then Darjeeling. Check Start on each leg.</p>`,
      ),
      card(
        "Chance",
        "<p>Use the landing roll. Collect awards from the bank except on birthdays.</p>" +
          events(chance, awards),
      ),
      card(
        "Community Chest",
        "<p>Use the landing roll. Pay fixed bills even without the named property.</p>" +
          events(chest, bills),
      ),
      card(
        "Trading and recovery",
        "<p>Offer an owned deed for cash. The buyer must accept. If a bill exceeds your cash, choose a sale, mortgage, trade or auction.</p><p>Opponents bid from ₹100 in ₹100 steps. Passing is final. Buildings and debt travel with the deed. With no bids the seller keeps it.</p>",
      ),
      card(
        "Winning the game",
        `<p>If recovery fails, remaining cash goes toward the bill and deeds return to the bank. The last solvent player wins.</p><p>${r.rounds ? "After " + r.rounds + " rounds, the highest net worth wins. Ties share victory." : "There is no round limit."} Net worth is cash plus deed prices and remaining paid improvements less debt.</p>`,
      ),
    ];
    modal(
      "Table handbook",
      '<div class="rulebook">' + cards.join("") + "</div>",
    );
  };
}
let audio;
export function sound() {
  if (prefs.sound === "Off" || !window.AudioContext) return;
  audio ??= new AudioContext();
  const o = audio.createOscillator(),
    v = audio.createGain();
  o.frequency.value = prefs.sound === "Bell" ? 860 : 240;
  v.gain.value = 0.08;
  v.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.16);
  o.connect(v).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + 0.17);
}

export function ask(title, detail, action) {
  const box = document.createElement("dialog");
  box.className = "decision";
  box.setAttribute("aria-labelledby", "decisionTitle");
  box.innerHTML =
    '<form method="dialog"><h2 id="decisionTitle">' +
    esc(title) +
    "</h2><p>" +
    esc(detail) +
    '</p><div class="decisionButtons"><button value="cancel" type="button">Cancel</button><button class="primary" value="yes">' +
    esc(action) +
    "</button></div></form>";
  document.body.append(box);
  box.querySelector("[value=cancel]").onclick = () => box.close("cancel");
  return new Promise((resolve) => {
    box.onclose = () => {
      box.remove();
      resolve(box.returnValue === "yes");
    };
    box.showModal();
  });
}
