import {
  route,
  makeDeeds,
  shortest,
  chance,
  chest,
  awards,
  bills,
} from "./board.js";
import {
  activeMortgages,
  openMortgage,
  applyRentToMortgage,
  MAX_ACTIVE_MORTGAGES,
} from "./mortgage.js";
export const defaults = {
  cash: 16600,
  start: 1500,
  direct: 1,
  lap: 0,
  doubles: 1,
  triple: 1,
  builds: 1,
  resale: 75,
  premium: 100,
  blue: 1,
  groups: 1,
  link: 1,
  interest: 0,
  early: 1,
  improve: 0,
  bonusLoans: 0,
  income: 100,
  wealth: 100,
  club: 100,
  rest: 100,
  jail: 100,
  sent: 500,
  variant: "Off",
  rounds: 0,
  reverse: 1,
  auction: 0,
  turnTime: 0,
};
export const money = (n) => "₹" + n.toLocaleString("en-IN");
export const up = (n) => Math.ceil(n / 100) * 100;
export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const owned = (s, p) => s.deeds.filter((d) => d.ownerId === p.id);
export const worth = (s, p) =>
  p.cash +
  sum(owned(s, p).map((d) => d.price + sum(d.paid) - d.mortgageBalance));
export const deed = (s, id) => s.deeds.find((d) => d.id === id);
export const current = (s) => s.players[s.turn];
const player = (s, id) => s.players.find((p) => p.id === id);
export const actor = (s) =>
  player(
    s,
    s.auction?.queue[0] ?? s.offer?.buyer ?? s.queue[0]?.from ?? current(s).id,
  );
export const live = (s) => s.players.filter((p) => !p.out);
function log(s, msg) {
  s.log.unshift(msg);
  s.log.length = Math.min(500, s.log.length);
}
export function create(seats, options = {}, random = Math.random) {
  const rules = { ...defaults, ...options };
  if (
    seats.length < 2 ||
    seats.length > 4 ||
    seats.every((p) => p.ai) ||
    new Set(seats.map((p) => p.id)).size !== seats.length ||
    seats.some((p) => ![0, 1, 2, 3].includes(p.id))
  )
    throw Error("Choose unique colours and at least one human.");
  const players = seats
    .map((p) => ({
      ...p,
      cash: rules.cash,
      pos: 0,
      jail: 0,
      tries: 0,
      skip: false,
      out: false,
      lap: false,
    }))
    .sort((a, b) => a.id - b.id);
  const s = {
    players,
    rules,
    deeds: makeDeeds(),
    round: 1,
    turn: 0,
    phase: "roll",
    queue: [],
    dice: [1, 1],
    built: 0,
    streak: 0,
    log: ["Table ready · " + money(rules.cash) + " each"],
    failed: [],
  };
  if (rules.variant !== "Off" && random() < 0.5) {
    const d = s.deeds[Math.floor(random() * 20)];
    s.variant = { id: d.id, hotel: random() < 0.5 };
    log(
      s,
      d.name +
        " · " +
        (s.variant.hotel ? "Hotel" : "First three steps") +
        " · " +
        rules.variant,
    );
  }
  return s;
}
export function linked(s, d) {
  const eligible = (x) =>
    x.ownerId === d.ownerId &&
    (s.rules.bonusLoans || !x.mortgageBalance) &&
    !x.paid.length;
  if (d.ownerId == null || !eligible(d)) return false;
  if (d.pair) return !!s.rules.link && eligible(deed(s, d.pair));
  return (
    !!s.rules.groups &&
    s.deeds.filter((x) => x.group === d.group && eligible(x)).length >=
      (d.group === "Blue" && s.rules.blue ? 2 : 3)
  );
}
export function rent(s, d, total = sum(s.dice)) {
  return (
    (d.rents?.[d.paid.length] ??
      (d.base || total * (d.id === 12 ? 100 : 200))) * (linked(s, d) ? 2 : 1)
  );
}
export function cost(s, d) {
  if (!d.group || d.paid.length >= 4) return Infinity;
  const hotel = d.paid.length === 3;
  if (s.variant?.id === d.id && s.variant.hotel === hotel)
    return s.rules.variant === "Free" ? 0 : Infinity;
  return d.house + (hotel ? s.rules.premium : 0);
}
export const resale = (s, d) =>
  up(((d.paid.at(-1) || 0) * s.rules.resale) / 100);
export const capacity = (s, p) =>
  activeMortgages(s.deeds, p.id) < MAX_ACTIVE_MORTGAGES;
export const eligible = (s, p, d) =>
  !p.out && p.id !== d.ownerId && (!d.mortgageBalance || capacity(s, p));
export const canBuild = (s, p, d) =>
  s.phase === "manage" &&
  s.built < s.rules.builds &&
  d.ownerId === p.id &&
  (!d.mortgageBalance || s.rules.improve) &&
  cost(s, d) <= p.cash;
function move(s, p, steps) {
  const dest = (p.pos + steps + 36) % 36;
  if (
    (steps > 0 && p.pos + steps >= 36) ||
    (steps < 0 && s.rules.reverse && p.pos > 0 && p.pos + steps <= 0)
  ) {
    const bonus = s.rules.start * (dest === 0 ? s.rules.direct : 1);
    p.cash += bonus;
    p.lap = true;
    log(s, p.name + " · Start +" + money(bonus));
  }
  p.pos = dest;
  log(s, p.name + " → " + route[dest]);
}
function bill(s, p, amount, reason, to, d) {
  if (amount)
    s.queue.push({ from: p.id, amount, reason, to: to?.id, property: d?.id });
}
function jail(s, p, sent) {
  if (sent) move(s, p, shortest(p.pos, 9));
  p.jail = sent ? s.rules.sent : s.rules.jail;
  p.tries = 0;
  s.again = false;
}
function land(s, p) {
  const id = p.pos,
    r = s.rules,
    d = deed(s, id),
    total = sum(s.dice),
    i = total - 2,
    others = live(s).filter((x) => x !== p),
    assets = owned(s, p);
  if (r.lap && !p.lap) return;
  if (d) {
    if (d.ownerId == null) s.queue.push({ buy: id });
    else if (d.ownerId !== p.id)
      bill(s, p, rent(s, d), d.name, player(s, d.ownerId), d);
  } else if (id === 5) bill(s, p, r.income * assets.length, "Income Tax");
  else if (id === 31)
    bill(s, p, r.wealth * sum(assets.map((x) => x.paid.length)), "Wealth Tax");
  else if (id === 9) jail(s, p, false);
  else if (id === 18) others.forEach((x) => bill(s, p, r.club, "Club", x));
  else if (id === 27)
    others.forEach((x) => bill(s, x, r.rest, "Rest House", p));
  else if (id === 7 || id === 20) {
    log(s, "Chance " + total + " · " + chance[i]);
    if (total === 2) others.forEach((x) => bill(s, x, 500, "Birthday", p));
    else if (total === 8) {
      p.skip = true;
      s.queue.push({ go: 27 });
    } else if (total === 9) s.queue.push({ go: 1 }, { go: 23 });
    else {
      p.cash += awards[i];
      log(s, p.name + " +" + money(awards[i]));
    }
  } else if (id === 16 || id === 29) {
    log(s, "Community Chest " + total + " · " + chest[i]);
    if ([3, 10].includes(total)) jail(s, p, true);
    else if (total === 12) {
      p.skip = true;
      s.queue.push({ go: 18 });
    } else
      bill(
        s,
        p,
        total === 9
          ? sum(
              assets.map((x) =>
                x.paid.length === 4 ? 500 : x.paid.length * 100,
              ),
            )
          : bills[i],
        chest[i],
      );
  }
}
function settle(s, b, amount) {
  const p = player(s, b.from),
    to = player(s, b.to);
  p.cash -= amount;
  log(
    s,
    p.name +
      " −" +
      money(amount) +
      " · " +
      b.reason +
      (to ? " → " + to.name : ""),
  );
  if (b.property) {
    const d = deed(s, b.property),
      result = applyRentToMortgage(d, amount);
    if (result.paid)
      log(
        s,
        d.name +
          (result.released
            ? " · Mortgage cleared"
            : " · Balance " + money(d.mortgageBalance)) +
          " · Bank " +
          money(result.paid) +
          " · Owner " +
          money(result.surplus),
      );
    amount = result.surplus;
  }
  if (to) to.cash += amount;
}
function finish(s) {
  s.phase = "over";
  s.queue = [];
  s.auction = null;
  s.offer = null;
  const best = Math.max(...live(s).map((p) => worth(s, p)));
  s.winners = live(s)
    .filter((p) => worth(s, p) === best)
    .map((p) => p.name);
  log(s, "Victory · " + s.winners.join(" & "));
}
function resolve(s) {
  const p = current(s);
  if (live(s).length === 1) return finish(s);
  if (p.out) {
    s.queue = [];
    return next(s);
  }
  while (s.queue.length) {
    const b = s.queue[0];
    if (b.go) {
      s.queue.shift();
      move(s, p, shortest(p.pos, b.go));
      const later = s.queue.splice(0);
      land(s, p);
      s.queue.push(...later);
      continue;
    }
    if (b.buy) {
      s.phase = "buy";
      return;
    }
    if (player(s, b.from).cash < b.amount) {
      s.phase = "debt";
      return;
    }
    settle(s, b, b.amount);
    s.queue.shift();
    s.failed = [];
  }
  s.phase = "manage";
}
function next(s) {
  s.again = false;
  s.streak = 0;
  s.built = 0;
  s.failed = [];
  do {
    s.turn = (s.turn + 1) % s.players.length;
    if (!s.turn) {
      if (s.round === s.rules.rounds) return finish(s);
      s.round++;
    }
    const p = current(s);
    if (p.out) continue;
    if (p.skip) {
      p.skip = false;
      log(s, p.name + " misses a turn");
      continue;
    }
    s.phase = "roll";
    return;
  } while (true);
}
function roll(s, p, dice) {
  s.dice = dice || [1, 2].map(() => 1 + Math.floor(Math.random() * 6));
  const total = sum(s.dice),
    double = s.dice[0] === s.dice[1];
  log(s, p.name + " rolled " + s.dice.join(" + "));
  s.again = false;
  if (p.jail) {
    if (!double && ++p.tries < 3) {
      s.phase = "manage";
      return;
    }
    p.jail = 0;
    p.tries = 0;
  } else if (double) {
    if (++s.streak === 3 && s.rules.triple) {
      jail(s, p, true);
      s.phase = "manage";
      return;
    }
    s.again = !!s.rules.doubles;
  }
  move(s, p, total);
  land(s, p);
  resolve(s);
}
function transfer(s, d, buyer, price) {
  const seller = player(s, d.ownerId);
  buyer.cash -= price;
  if (seller) seller.cash += price;
  d.ownerId = buyer.id;
  log(
    s,
    buyer.name +
      " bought " +
      d.name +
      " · " +
      money(price) +
      (seller ? " from " + seller.name : ""),
  );
}
function bid(s, pass) {
  const a = s.auction,
    d = deed(s, a.id),
    p = actor(s);
  if (!pass && p.cash < a.price + 100) return false;
  a.queue.shift();
  if (!pass) {
    if (a.leader != null) a.queue.push(a.leader);
    a.leader = p.id;
    a.price += 100;
  }
  if (a.queue.length) return true;
  if (a.leader != null) transfer(s, d, player(s, a.leader), a.price);
  else {
    s.failed.push(d.id);
    log(s, d.name + " · No bids");
  }
  s.auction = null;
  resolve(s);
  return true;
}
export function recoverable(s, p) {
  return owned(s, p).some(
    (d) =>
      d.paid.length ||
      (!d.mortgageBalance && capacity(s, p)) ||
      (!s.failed.includes(d.id) &&
        live(s).some((x) => eligible(s, x, d) && x.cash >= 100)),
  );
}
export function act(s, action, id, extra) {
  if (s.phase === "over") return false;
  const p = actor(s),
    d = deed(s, id),
    phase = s.phase,
    b = s.queue[0];
  if (phase === "auction")
    return ["bid", "pass"].includes(action) && bid(s, action === "pass");
  if (phase === "offer") {
    if (!["accept", "reject"].includes(action)) return false;
    if (action === "accept") transfer(s, deed(s, s.offer.id), p, s.offer.price);
    s.offer = null;
    resolve(s);
    return true;
  }
  if (action === "roll" && phase === "roll") roll(s, p, extra);
  else if (
    action === "bail" &&
    phase === "roll" &&
    p.jail &&
    p.cash >= p.jail
  ) {
    p.cash -= p.jail;
    log(s, p.name + " paid " + money(p.jail) + " to leave Jail");
    p.jail = 0;
    p.tries = 0;
  } else if (phase === "buy" && ["buy", "decline"].includes(action)) {
    const asset = deed(s, b.buy);
    if (action === "buy" && p.cash < asset.price) return false;
    s.queue.shift();
    if (action === "buy") transfer(s, asset, p, asset.price);
    else if (s.rules.auction) {
      s.auction = {
        id: asset.id,
        price: 0,
        queue: live(s)
          .filter((x) => x !== p)
          .map((x) => x.id),
      };
      s.phase = "auction";
      return true;
    }
    resolve(s);
  } else if (action === "end" && phase === "manage") {
    if (s.again) {
      s.phase = "roll";
      s.again = false;
    } else next(s);
  } else if (action === "bankrupt" && phase === "debt" && !recoverable(s, p)) {
    settle(s, b, p.cash);
    p.out = true;
    owned(s, p).forEach((x) =>
      Object.assign(x, { ownerId: null, paid: [], mortgageBalance: 0 }),
    );
    log(s, p.name + " is bankrupt");
    s.queue.shift();
    s.failed = [];
    resolve(s);
  } else if (["manage", "debt"].includes(phase) && d && d.ownerId === p.id) {
    if (action === "mortgage" && capacity(s, p) && !d.mortgageBalance) {
      const value = openMortgage(s.deeds, p, id);
      d.mortgageBalance += up((value * s.rules.interest) / 100);
      d.initial = d.mortgageBalance;
      log(s, p.name + " mortgaged " + d.name + " +" + money(value));
    } else if (
      action === "repay" &&
      s.rules.early &&
      d.mortgageBalance &&
      p.cash >= d.mortgageBalance
    ) {
      p.cash -= d.mortgageBalance;
      log(s, d.name + " · Repaid " + money(d.mortgageBalance));
      d.mortgageBalance = 0;
    } else if (action === "build" && canBuild(s, p, d)) {
      const amount = cost(s, d);
      p.cash -= amount;
      d.paid.push(amount);
      s.built++;
      log(s, d.name + " · Built for " + money(amount));
    } else if (action === "sell" && d.paid.length) {
      const value = resale(s, d);
      p.cash += value;
      d.paid.pop();
      log(s, d.name + " · Sold level +" + money(value));
    } else if (
      action === "auction" &&
      phase === "debt" &&
      !s.failed.includes(id)
    ) {
      const queue = live(s)
        .filter((x) => eligible(s, x, d) && x.cash >= 100)
        .map((x) => x.id);
      if (!queue.length) return false;
      s.auction = { id, price: 0, queue };
      s.phase = "auction";
      return true;
    } else if (action === "trade" && extra) {
      const buyer = player(s, extra.buyer);
      if (
        !buyer ||
        !eligible(s, buyer, d) ||
        !Number.isSafeInteger(extra.price) ||
        extra.price < 100 ||
        extra.price % 100 ||
        extra.price > buyer.cash
      )
        return false;
      s.offer = { id, price: extra.price, buyer: buyer.id };
      s.phase = "offer";
      return true;
    } else return false;
    resolve(s);
  } else return false;
  return true;
}
