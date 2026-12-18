function suggestSettlements(members) {
  const creditors = members
    .filter((member) => member.balance > 0)
    .map((member) => ({ id: member.id, name: member.name, remaining: member.balance }))
    .sort((a, b) => b.remaining - a.remaining);

  const debtors = members
    .filter((member) => member.balance < 0)
    .map((member) => ({ id: member.id, name: member.name, remaining: -member.balance }))
    .sort((a, b) => b.remaining - a.remaining);

  const payments = [];
  let d = 0;
  let c = 0;

  while (d < debtors.length && c < creditors.length) {
    const amount = Math.min(debtors[d].remaining, creditors[c].remaining);

    payments.push({
      from: { id: debtors[d].id, name: debtors[d].name },
      to: { id: creditors[c].id, name: creditors[c].name },
      amount,
    });

    debtors[d].remaining -= amount;
    creditors[c].remaining -= amount;

    if (debtors[d].remaining === 0) d++;
    if (creditors[c].remaining === 0) c++;
  }

  return payments;
}

module.exports = { suggestSettlements };