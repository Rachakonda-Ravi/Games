export const route =
  "Start|Mumbai|Water Works|Railway|Ahmedabad|Income Tax|Indore|Chance|Jaipur|Jail|Delhi|Chandigarh|Electric Company|Bus Service|Shimla|Amritsar|Community Chest|Srinagar|Club|Agra|Chance|Kanpur|Patna|Darjeeling|Air India|Calcutta|Hyderabad|Rest House|Chennai|Community Chest|Bangalore|Wealth Tax|Ooty|Cochin|Motor Boat|Margoa".split(
    "|",
  );
export const stages = ["Site", "Office", "Bungalow", "Godown", "Hotel"];
export const colours = ["Green", "Blue", "Red", "Gold"];
const cities = [
  ["Green", "Mumbai", 8500, 1200, 4000, 5000, 7000, 9000, 7500, 5500],
  ["Green", "Delhi", 6000, 800, 3000, 4500, 5500, 7500, 5000, 3500],
  ["Green", "Shimla", 2200, 200, 1000, 2000, 4500, 6000, 3500, 1500],
  ["Green", "Agra", 4000, 400, 1500, 3000, 4500, 5500, 4500, 2000],
  ["Green", "Darjeeling", 2500, 200, 900, 1600, 2500, 3500, 3000, 1300],
  ["Green", "Ooty", 2500, 200, 900, 1600, 2500, 3500, 3000, 1300],
  ["Red", "Indore", 3000, 300, 1200, 2000, 4000, 5500, 4000, 1200],
  ["Red", "Kanpur", 4000, 400, 1500, 3000, 4500, 5500, 4500, 3000],
  ["Red", "Calcutta", 6500, 800, 3200, 4500, 6500, 8500, 6000, 3500],
  ["Red", "Bangalore", 2500, 400, 1500, 3000, 4500, 5500, 4000, 1100],
  ["Red", "Cochin", 3000, 300, 1200, 2000, 4000, 5500, 4000, 1500],
  ["Gold", "Ahmedabad", 4000, 400, 1500, 3000, 4000, 5000, 4500, 2000],
  ["Gold", "Jaipur", 3000, 300, 1200, 2000, 4000, 5500, 4000, 1500],
  ["Gold", "Srinagar", 5000, 600, 3500, 5000, 7000, 8000, 6000, 3500],
  ["Gold", "Patna", 2000, 200, 800, 2000, 3000, 4500, 2500, 1000],
  ["Gold", "Hyderabad", 3500, 300, 1200, 2000, 4500, 6000, 5000, 2000],
  ["Gold", "Chennai", 7000, 900, 3500, 5000, 7000, 8500, 6500, 4500],
  ["Gold", "Margoa", 4000, 400, 2200, 3500, 5000, 6500, 4500, 2000],
  ["Blue", "Chandigarh", 2500, 200, 900, 1600, 2500, 3500, 3000, 1300],
  ["Blue", "Amritsar", 3300, 300, 1400, 2800, 4000, 5000, 3500, 1600],
];
const services = [
  [2, 24, 3200, 1600, 500, "tap"],
  [24, 2, 10500, 9000, 1200, "plane"],
  [3, 13, 9500, 4800, 1000, "train"],
  [13, 3, 3500, 1800, 600, "bus"],
  [12, 34, 2500, 1300, 0, "bolt"],
  [34, 12, 5500, 2800, 0, "boat"],
];
export function makeDeeds() {
  return [
    ...cities.map(
      ([
        group,
        name,
        price,
        site,
        office,
        bungalow,
        godown,
        hotel,
        house,
        mortgageValue,
      ]) => ({
        id: route.indexOf(name),
        group,
        price,
        rents: [site, office, bungalow, godown, hotel],
        house,
        hotel: house + 100,
        mortgageValue,
      }),
    ),
    ...services.map(([id, pair, price, mortgageValue, base, icon]) => ({
      id,
      pair,
      price,
      mortgageValue,
      base,
      icon,
    })),
  ].map((d) => ({
    ...d,
    name: route[d.id],
    ownerId: null,
    paid: [],
    mortgageBalance: 0,
  }));
}
export function shortest(from, to) {
  const forward = (to - from + 36) % 36;
  return forward > 18 ? forward - 36 : forward;
}
export const chance = [
  "Birthday",
  "Lottery",
  "Beauty contest",
  "Crossword",
  "Income tax refund",
  "Jackpot",
  "Rest House · miss next turn",
  "Mumbai then Darjeeling",
  "Share interest",
  "Export prize",
  "Stock sale",
];
export const chest = [
  "Share market loss",
  "Go to Jail",
  "Driving fine",
  "School and medical fees",
  "House repairs",
  "Marriage",
  "Godown fire",
  "General repairs",
  "Go to Jail",
  "Insurance",
  "Club · miss next turn",
];
export const awards = [
  500, 2500, 2500, 1000, 2000, 2000, 0, 0, 1500, 3000, 3000,
];
export const bills = [2000, 0, 1000, 1000, 1500, 2000, 3000, 0, 0, 1500, 0];
