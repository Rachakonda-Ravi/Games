import { stages, route } from "../backend/board.js";
import { cost, linked, money, rent, sum } from "../backend/gameplay.js";
import { icon } from "./art.js";

// Position in the local illustration sheets, independent of deed ordering in saved games.
const cities = [
  1, 10, 14, 19, 23, 32, 6, 21, 25, 30, 33, 4, 8, 17, 22, 26, 28, 35, 11, 15,
];
const captions = [
  "Gateway of India",
  "India Gate",
  "Christ Church",
  "Agra Fort",
  "Himalayan railway",
  "Nilgiri tea gardens",
  "Rajwada Palace",
  "Clock tower",
  "Howrah Bridge",
  "Vidhana Soudha",
  "Fishing nets at sunset",
  "Carved stepwell",
  "Hawa Mahal",
  "Dal Lake",
  "Golghar",
  "Charminar",
  "Marina Beach",
  "Goan church",
  "Sukhna Lake",
  "Golden Temple",
];
const services = [2, 24, 3, 13, 12, 34];
function picture(d) {
  const city = !!d.group,
    index = (city ? cities : services).indexOf(d.id);
  const cols = city ? 4 : 3,
    rows = city ? 5 : 2;
  const x = (100 * (index % cols)) / (cols - 1),
    y = (100 * Math.floor(index / cols)) / (rows - 1);
  return `<figure><div class="print"><div class="scene ${city ? "city" : "service"}" style="background-position:${x}% ${y}%"></div></div><figcaption>${city ? captions[index] : d.name}</figcaption></figure>`;
}
function development(s, d) {
  const rows = stages
    .map((stage, i) => {
      const amount = i === 0 ? d.price : cost(s, { ...d, paid: Array(i - 1) });
      const price =
        amount === Infinity ? "Blocked" : amount === 0 ? "Free" : money(amount);
      const active = i === d.paid.length;
      return `<tr ${active ? 'aria-current="step"' : ""}><th scope="row">${icon(i || "bank")} ${stage}</th><td>${price}</td><td>${money(active ? rent(s, d) : d.rents[i])}</td></tr>`;
    })
    .join("");
  return `<table class="rates"><thead><tr><th>Level</th><th>Cost</th><th>Rent</th></tr></thead><tbody>${rows}</tbody></table><p class="hint">Site cost is the purchase price. Each upgrade cost covers one step.${linked(s, d) ? " Current rent includes the colour bonus." : ""}</p>`;
}
function service(s, d) {
  const rate = (n) =>
    d.base
      ? money(n * d.base)
      : money(n * (d.id === 12 ? 100 : 200)) + " × roll";
  return `<table class="rates"><thead><tr><th>Ownership</th><th>Rent</th></tr></thead><tbody><tr aria-current="${linked(s, d) ? "false" : "step"}"><th>Single</th><td>${rate(1)}</td></tr><tr aria-current="${linked(s, d) ? "step" : "false"}"><th>Linked</th><td>${s.rules.link ? rate(2) : "Off"}</td></tr></tbody></table><p>Partner · <strong>${route[d.pair]}</strong></p><p class="hint">${d.base ? "Service deeds cannot be developed." : "Rent shown for a roll of " + sum(s.dice) + "."}</p>`;
}
export function deedCard(s, d, holder) {
  return `<div class="deed ${d.group || ""}"><div class="deedInfo">${picture(d)}<div class="ownership"><strong>${holder}</strong><span>${d.group ? d.group + " group" : "Service"} · ${d.group ? stages[d.paid.length] : "No development"}</span></div></div>
 <div><div class="values"><div>Price<b>${money(d.price)}</b></div><div>Current rent<b>${money(rent(s, d))}</b></div><div>Mortgage<b>${money(d.mortgageValue)}</b></div></div>
 ${d.group ? development(s, d) : service(s, d)}
 ${d.mortgageBalance ? `<div class="balance"><b>${money(d.mortgageBalance)} outstanding</b><progress aria-label="Repaid" max="${d.initial}" value="${d.initial - d.mortgageBalance}"></progress>${money(d.initial - d.mortgageBalance)} repaid</div>` : ""}</div></div>`;
}
