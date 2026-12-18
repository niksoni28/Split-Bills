function splitEqually(amount, memberIds) {
  const baseShare = Math.floor(amount / memberIds.length);
  const leftover = amount % memberIds.length;

  return memberIds.map((userId, index) => ({
    user: userId,
    amount: index < leftover ? baseShare + 1 : baseShare,
  }));
}

function calculateBalances(memberIds, expenses) {
  const balances = {};
  memberIds.forEach((id) => {
    balances[id] = 0;
  });

  expenses.forEach((expense) => {
    balances[expense.paidBy.toString()] += expense.amount;
    expense.shares.forEach((share) => {
      balances[share.user.toString()] -= share.amount;
    });
  });

  return balances;
}

module.exports = { splitEqually, calculateBalances };