import {
  actor,
  owned,
  deed,
  capacity,
  canBuild,
  live,
  eligible,
  sum,
  worth,
} from "./gameplay.js";
export function decision(s, difficulty = "Balanced") {
  const p = actor(s),
    assets = owned(s, p),
    reserve = { Cautious: 4000, Balanced: 2400, Bold: 900 }[difficulty];
  const value = (d) => d.price + sum(d.paid) - d.mortgageBalance;
  switch (s.phase) {
    case "roll":
      return [p.jail && p.cash >= reserve + p.jail ? "bail" : "roll"];
    case "buy":
      return [
        p.cash >= deed(s, s.queue[0].buy).price + reserve ? "buy" : "decline",
      ];
    case "auction":
      return [
        s.auction.price + 100 <=
        Math.min(p.cash - reserve, value(deed(s, s.auction.id)) * 0.85)
          ? "bid"
          : "pass",
      ];
    case "offer":
      return [
        s.offer.price <=
        Math.min(p.cash - reserve, value(deed(s, s.offer.id)) * 0.9)
          ? "accept"
          : "reject",
      ];
    case "manage": {
      const build = assets
        .filter((d) => canBuild(s, p, d))
        .sort((a, b) => b.paid.length - a.paid.length)[0];
      const debt = assets.find(
        (d) =>
          d.mortgageBalance &&
          s.rules.early &&
          p.cash >= reserve + d.mortgageBalance,
      );
      if (debt) return ["repay", debt.id];
      if (build && p.cash >= reserve + build.house + s.rules.premium)
        return ["build", build.id];
      return ["end"];
    }
    case "debt": {
      const loan =
        capacity(s, p) &&
        assets
          .filter((d) => !d.mortgageBalance)
          .sort((a, b) => b.mortgageValue - a.mortgageValue)[0];
      if (loan) return ["mortgage", loan.id];
      const sale = assets.find((d) => d.paid.length);
      if (sale) return ["sell", sale.id];
      const auction = assets.find(
        (d) =>
          !s.failed.includes(d.id) &&
          live(s).some((x) => eligible(s, x, d) && x.cash >= 100),
      );
      return auction ? ["auction", auction.id] : ["bankrupt"];
    }
  }
}
