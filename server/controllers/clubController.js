const Club = require('../models/Club');
const Event = require('../models/Event');
const RSVP = require('../models/RSVP');
const User = require('../models/User');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');

// @desc    List all clubs (optionally filter by category or search text)
// @route   GET /api/clubs
// @access  Public
const getClubs = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const filter = {};

  if (category) filter.category = category;
  if (search) filter.$text = { $search: search };

  const clubs = await Club.find(filter)
    .populate('admins', 'name email')
    .sort({ name: 1 });

  res.json({ clubs });
});

// @desc    Get a single club by id
// @route   GET /api/clubs/:id
// @access  Public
const getClubById = asyncHandler(async (req, res) => {
  const club = await Club.findById(req.params.id).populate('admins', 'name email');
  if (!club) throw new ApiError(404, 'Club not found');
  res.json({ club });
});

// @desc    Create a new club
// @route   POST /api/clubs
// @access  Private (site_admin only - club_admins manage an existing club, they don't create new ones)
const createClub = asyncHandler(async (req, res) => {
  const { name, category, description, logoColor, adminEmail } = req.body;

  const club = await Club.create({
    name,
    category,
    description,
    logoColor,
    createdBy: req.user._id,
  });

  // Optionally promote an existing user to club_admin of this club right away
  if (adminEmail) {
    const admin = await User.findOne({ email: adminEmail });
    if (admin) {
      admin.role = 'club_admin';
      admin.club = club._id;
      await admin.save();
      club.admins.push(admin._id);
      await club.save();
    }
  }

  res.status(201).json({ club });
});

// @desc    Update a club's details
// @route   PUT /api/clubs/:id
// @access  Private (site_admin, or the club_admin assigned to this club)
const updateClub = asyncHandler(async (req, res) => {
  const club = await Club.findById(req.params.id);
  if (!club) throw new ApiError(404, 'Club not found');

  const isSiteAdmin = req.user.role === 'site_admin';
  const isClubAdmin =
    req.user.role === 'club_admin' && req.user.club && req.user.club.toString() === club._id.toString();

  if (!isSiteAdmin && !isClubAdmin) {
    throw new ApiError(403, 'You do not manage this club');
  }

  const { name, category, description, logoColor } = req.body;
  if (name !== undefined) club.name = name;
  if (category !== undefined) club.category = category;
  if (description !== undefined) club.description = description;
  if (logoColor !== undefined) club.logoColor = logoColor;

  await club.save();
  res.json({ club });
});

// @desc    Delete a club and its events/RSVPs
// @route   DELETE /api/clubs/:id
// @access  Private (site_admin only)
const deleteClub = asyncHandler(async (req, res) => {
  const club = await Club.findById(req.params.id);
  if (!club) throw new ApiError(404, 'Club not found');

  const events = await Event.find({ club: club._id }, '_id');
  const eventIds = events.map((e) => e._id);

  await RSVP.deleteMany({ event: { $in: eventIds } });
  await Event.deleteMany({ club: club._id });
  await club.deleteOne();

  res.json({ message: 'Club and its events removed' });
});

module.exports = { getClubs, getClubById, createClub, updateClub, deleteClub };
