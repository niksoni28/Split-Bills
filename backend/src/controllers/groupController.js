const mongoose = require('mongoose');
const User = require('../models/User');
const Group = require('../models/Group');
const Expense = require('../models/Expense');
const { calculateBalances } = require('../utils/split');
const { suggestSettlements } = require('../utils/settlements');
const formatExpense = require('../utils/formatExpense');

function formatGroup(group) {
  return {
    id: group._id,
    name: group.name,
    createdBy: group.createdBy,
    createdAt: group.createdAt,
    members: group.members.map((member) => ({ id: member._id, name: member.name })),
  };
}

async function createGroup(req, res) {
  const { name, memberIds } = req.body;

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ message: 'Group name is required' });
  }
  if (name.trim().length > 50) {
    return res.status(400).json({ message: 'Group name must be 50 characters or less' });
  }

  const idsAreValid =
    Array.isArray(memberIds) &&
    memberIds.every((id) => typeof id === 'string' && mongoose.isValidObjectId(id));
  if (!idsAreValid) {
    return res.status(400).json({ message: 'memberIds must be an array of valid user ids' });
  }

  const uniqueMemberIds = [...new Set([req.user.id, ...memberIds])];
  if (uniqueMemberIds.length < 2) {
    return res.status(400).json({ message: 'A group needs at least 2 members' });
  }

  const existingUsers = await User.countDocuments({ _id: { $in: uniqueMemberIds } });
  if (existingUsers !== uniqueMemberIds.length) {
    return res.status(400).json({ message: 'One or more members do not exist' });
  }

  const group = await Group.create({
    name: name.trim(),
    members: uniqueMemberIds,
    createdBy: req.user.id,
  });
  await group.populate('members', 'name');

  res.status(201).json(formatGroup(group));
}

async function listGroups(req, res) {
  const groups = await Group.find({ members: req.user.id })
    .populate('members', 'name')
    .sort({ createdAt: -1 });

  res.json(groups.map(formatGroup));
}

async function getGroup(req, res) {
  const group = req.group;

  const expenses = await Expense.find({ group: group._id }).sort({ createdAt: -1, _id: -1 });

  const memberIds = group.members.map((member) => member._id.toString());
  const balances = calculateBalances(memberIds, expenses);

  const members = group.members.map((member) => ({
    id: member._id,
    name: member.name,
    balance: balances[member._id.toString()],
  }));

  res.json({
    id: group._id,
    name: group.name,
    createdBy: group.createdBy,
    createdAt: group.createdAt,
    members,
    suggestions: suggestSettlements(members),
    expenses: expenses.map((expense) => formatExpense(expense, group.members)),
  });
}

module.exports = { createGroup, listGroups, getGroup };