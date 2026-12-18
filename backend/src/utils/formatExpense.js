function formatExpense(expense, members) {
  const nameById = {};
  members.forEach((member) => {
    nameById[member._id.toString()] = member.name;
  });

  const person = (id) => ({ id, name: nameById[id.toString()] });

  return {
    id: expense._id,
    description: expense.description,
    amount: expense.amount,
    paidBy: person(expense.paidBy),
    shares: expense.shares.map((share) => ({ user: person(share.user), amount: share.amount })),
    createdAt: expense.createdAt,
  };
}

module.exports = formatExpense;