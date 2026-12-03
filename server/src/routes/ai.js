const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { protect } = require('../middleware/auth');
const callAI = require('../services/aiClient');
const httpError = require('../utils/httpError');
const Conversation = require('../models/Conversation');

router.use(protect);
router.use(rateLimit({ windowMs: 60 * 1000, max: 30, message: { success: false, message: 'Slow down a little. Too many AI requests.' } }));

// Chat with memory: saves the conversation in MongoDB
router.post('/chat', async (req, res, next) => {
  try {
    const { conversationId, message } = req.body;
    if (typeof message !== 'string' || !message.trim()) throw httpError(400, 'Type a message first');
    if (message.length > 4000) throw httpError(400, 'Message is too long (4000 characters max)');

    let conv = null;
    if (conversationId) {
      conv = await Conversation.findOne({ _id: conversationId, user: req.user.id });
      if (!conv) throw httpError(404, 'Conversation not found');
    } else {
      conv = new Conversation({ user: req.user.id, title: message.trim().slice(0, 60), messages: [] });
    }

    conv.messages.push({ role: 'user', content: message.trim() });
    const history = conv.messages.slice(-10).map((m) => ({ role: m.role, content: m.content }));
    const out = await callAI('/chat', { messages: history });
    conv.messages.push({ role: 'assistant', content: out.result });
    await conv.save();
    res.json({ success: true, data: conv });
  } catch (e) { next(e); }
});

// One-shot AI tools. Only these tasks are allowed, and only these fields are forwarded.
const TASKS = ['summarize', 'translate', 'generate', 'quiz', 'document-qa', 'resume-tips', 'interview', 'recommend', 'insights', 'code'];
const FIELDS = ['text', 'question', 'language', 'topic', 'count', 'role', 'level', 'goal', 'skills', 'data'];

router.post('/:task', async (req, res, next) => {
  try {
    if (!TASKS.includes(req.params.task)) throw httpError(404, 'Unknown AI task');
    const payload = {};
    FIELDS.forEach((f) => { if (req.body[f] !== undefined) payload[f] = req.body[f]; });
    const out = await callAI(`/${req.params.task}`, payload);
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

module.exports = router;
