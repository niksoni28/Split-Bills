const Expense = require('../models/Expense');
const { splitEqually } = require('../utils/split');
const formatExpense = require('../utils/formatExpense');

const MIN_AMOUNT = 100;
const MAX_AMOUNT = 10000000;

async function addExpense(req, res) {
  const { description, amount, paidBy } = req.body;
  const group = req.group;
  const memberIds = group.members.map((member) => member._id.toString());

  if (typeof description !== 'string' || !description.trim()) {
    return res.status(400).json({ message: 'Description is required' });
  }
  if (description.trim().length > 100) {
    return res.status(400).json({ message: 'Description must be 100 characters or less' });
  }

  if (!Number.isInteger(amount) || amount < MIN_AMOUNT || amount > MAX_AMOUNT) {
    return res.status(400).json({
      message: 'Amount must be a whole number of paise between 100 (₹1) and 10000000 (₹1,00,000)',
    });
  }

  if (typeof paidBy !== 'string' || !memberIds.includes(paidBy)) {
    return res.status(400).json({ message: 'paidBy must be a member of this group' });
  }

  const shares = splitEqually(amount, memberIds);

  const expense = await Expense.create({
    group: group._id,
    description: description.trim(),
    amount,
    paidBy,
    shares,
  });

  res.status(201).json(formatExpense(expense, group.members));
}

module.exports = { addExpense };