const router = require('express').Router();
const crud = require('./crud');

router.use('/auth', require('./auth'));
router.use('/profile', require('./profile'));
router.use('/ai', require('./ai'));
router.use('/info', require('./info'));

// Owner-only CRUD collections: crud(Model, editableFields, notificationLabel)
router.use('/conversations', crud(require('../models/Conversation'), ['title']));
router.use('/notes', crud(require('../models/Note'), ['title', 'content', 'tags'], 'Note'));
router.use('/quizzes', crud(require('../models/Quiz'), ['topic', 'questions', 'score', 'total'], 'Quiz result'));
router.use('/studyplans', crud(require('../models/StudyPlan'), ['subject', 'topic', 'dueDate', 'done'], 'Study task'));
router.use('/expenses', crud(require('../models/Expense'), ['title', 'amount', 'type', 'category', 'date'], 'Transaction'));
router.use('/budgets', crud(require('../models/Budget'), ['month', 'category', 'limit'], 'Budget'));
router.use('/resumes', crud(require('../models/Resume'), ['fullName', 'email', 'phone', 'title', 'summary', 'skills', 'experience', 'education', 'projects'], 'Resume'));
router.use('/jobs', crud(require('../models/SavedJob'), ['title', 'company', 'url', 'location', 'status'], 'Job'));
router.use('/projects', crud(require('../models/Project'), ['name', 'description', 'status', 'repoUrl', 'techStack'], 'Project'));

module.exports = router;
