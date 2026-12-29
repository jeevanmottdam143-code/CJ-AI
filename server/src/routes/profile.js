const router = require('express').Router();
const { protect } = require('../middleware/auth');
const Profile = require('../models/Profile');
const User = require('../models/User');

router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const profile = await Profile.findOneAndUpdate({ user: req.user.id }, {}, { new: true, upsert: true, setDefaultsOnInsert: true });
    const user = await User.findById(req.user.id);
    res.json({ success: true, data: { name: user.name, email: user.email, bio: profile.bio, city: profile.city, githubUsername: profile.githubUsername, skills: profile.skills } });
  } catch (e) { next(e); }
});

router.put('/', async (req, res, next) => {
  try {
    const { name, bio, city, githubUsername, skills } = req.body;
    const update = {};
    if (typeof bio === 'string') update.bio = bio;
    if (typeof city === 'string') update.city = city;
    if (typeof githubUsername === 'string') update.githubUsername = githubUsername.trim();
    if (Array.isArray(skills)) update.skills = skills.map(String).slice(0, 40);
    const profile = await Profile.findOneAndUpdate({ user: req.user.id }, update, { new: true, upsert: true, runValidators: true });
    let user = await User.findById(req.user.id);
    if (typeof name === 'string' && name.trim().length >= 2) { user.name = name.trim(); await user.save(); }
    res.json({ success: true, data: { name: user.name, email: user.email, bio: profile.bio, city: profile.city, githubUsername: profile.githubUsername, skills: profile.skills } });
  } catch (e) { next(e); }
});

module.exports = router;
