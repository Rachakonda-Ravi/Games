export const MAX_ACTIVE_MORTGAGES = 3;

// Count balances directly so repayment and restored games need no separate counter.
export function activeMortgages(deeds, ownerId) {
  return deeds.filter((d) => d.ownerId === ownerId && d.mortgageBalance > 0)
    .length;
}

export function openMortgage(deeds, player, deedId) {
  const deed = deeds.find((d) => d.id === deedId);
  if (!deed || player.id == null || deed.ownerId !== player.id)
    throw new Error("You must own this property.");
  if (deed.mortgageBalance > 0) throw new Error("Already mortgaged.");
  if (activeMortgages(deeds, player.id) >= MAX_ACTIVE_MORTGAGES) {
    throw new Error(
      "You already have three active mortgages. Clear one before taking another.",
    );
  }
  const amount = deed.mortgageValue;
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount % 100)
    throw new Error("Invalid mortgage value.");
  deed.mortgageBalance = amount;
  player.cash += amount;
  return amount;
}

// Leave any surplus to the rent settlement rule.
export function applyRentToMortgage(deed, rent) {
  if (!Number.isSafeInteger(rent) || rent < 0 || rent % 100)
    throw new Error("Invalid rent.");
  const balance = deed.mortgageBalance ?? 0;
  const paid = Math.min(balance, rent);
  deed.mortgageBalance = balance - paid;
  return {
    paid,
    surplus: rent - paid,
    released: balance > 0 && deed.mortgageBalance === 0,
  };
}
