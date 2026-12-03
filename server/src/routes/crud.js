const express = require('express');
const { protect } = require('../middleware/auth');

// Reusable owner-only CRUD router. Every query is filtered by the logged-in user's id,
// so one user can never read or change another user's data.
module.exports = function crud(Model, allowed, label) {
  const router = express.Router();
  router.use(protect);

  const pick = (body) =>
    allowed.reduce((out, key) => {
      if (body[key] !== undefined) out[key] = body[key];
      return out;
    }, {});

  router.get('/', async (req, res, next) => {
    try {
      const items = await Model.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(500);
      res.json({ success: true, data: items });
    } catch (e) { next(e); }
  });

  router.post('/', async (req, res, next) => {
    try {
      const item = await Model.create({ ...pick(req.body), user: req.user.id });
      const io = req.app.get('io');
      if (io && label) io.to(`user:${req.user.id}`).emit('notification', { message: `${label} added` });
      res.status(201).json({ success: true, data: item });
    } catch (e) { next(e); }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const item = await Model.findOneAndUpdate(
        { _id: req.params.id, user: req.user.id }, pick(req.body), { new: true, runValidators: true });
      if (!item) return res.status(404).json({ success: false, message: 'Not found' });
      res.json({ success: true, data: item });
    } catch (e) { next(e); }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const item = await Model.findOneAndDelete({ _id: req.params.id, user: req.user.id });
      if (!item) return res.status(404).json({ success: false, message: 'Not found' });
      res.json({ success: true, data: { id: item._id } });
    } catch (e) { next(e); }
  });

  return router;
};
