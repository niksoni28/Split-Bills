const mongoose = require('mongoose');
const Group = require('../models/Group');

async function loadGroup(req, res, next) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid group id' });
  }

  const group = await Group.findById(id).populate('members', 'name');
  if (!group) {
    return res.status(404).json({ message: 'Group not found' });
  }

  const isMember = group.members.some((member) => member._id.toString() === req.user.id);
  if (!isMember) {
    return res.status(403).json({ message: 'You are not a member of this group' });
  }

  req.group = group;
  next();
}

module.exports = loadGroup;