const Event = require('../models/Event');
const Club = require('../models/Club');
const RSVP = require('../models/RSVP');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');

// Helper: does the current user manage the given club?
const canManageClub = (user, clubId) =>
  user.role === 'site_admin' ||
  (user.role === 'club_admin' && user.club && user.club.toString() === clubId.toString());

// @desc    List events, optionally scoped to a club, with optional upcoming-only filter
// @route   GET /api/events?club=<clubId>&upcoming=true
// @access  Public
const getEvents = asyncHandler(async (req, res) => {
  const { club, upcoming } = req.query;
  const filter = {};
  if (club) filter.club = club;
  if (upcoming === 'true') filter.date = { $gte: new Date() };

  const events = await Event.find(filter)
    .populate('club', 'name category logoColor')
    .sort({ date: 1 });

  // Attach RSVP counts in bulk to avoid N+1 queries
  const counts = await RSVP.aggregate([
    { $match: { event: { $in: events.map((e) => e._id) }, status: 'going' } },
    { $group: { _id: '$event', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

  const eventsWithCounts = events.map((e) => ({
    ...e.toObject(),
    attendeeCount: countMap.get(e._id.toString()) || 0,
  }));

  res.json({ events: eventsWithCounts });
});

// @desc    Get a single event by id
// @route   GET /api/events/:id
// @access  Public
const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).populate('club', 'name category logoColor');
  if (!event) throw new ApiError(404, 'Event not found');

  const attendeeCount = await RSVP.countDocuments({ event: event._id, status: 'going' });

  let myRsvp = null;
  if (req.user) {
    const existing = await RSVP.findOne({ event: event._id, user: req.user._id });
    myRsvp = existing ? existing.status : null;
  }

  res.json({ event: { ...event.toObject(), attendeeCount }, myRsvp });
});

// @desc    Create an event under a club
// @route   POST /api/events
// @access  Private (club_admin of that club, or site_admin)
const createEvent = asyncHandler(async (req, res) => {
  const { club: clubId, title, description, date, location, capacity } = req.body;

  const club = await Club.findById(clubId);
  if (!club) throw new ApiError(404, 'Club not found');

  if (!canManageClub(req.user, club._id)) {
    throw new ApiError(403, 'You do not manage this club');
  }

  const event = await Event.create({
    club: club._id,
    title,
    description,
    date,
    location,
    capacity,
    createdBy: req.user._id,
  });

  res.status(201).json({ event });
});

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Private (club_admin of the owning club, or site_admin)
const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found');

  if (!canManageClub(req.user, event.club)) {
    throw new ApiError(403, 'You do not manage this event');
  }

  const { title, description, date, location, capacity } = req.body;
  if (title !== undefined) event.title = title;
  if (description !== undefined) event.description = description;
  if (date !== undefined) event.date = date;
  if (location !== undefined) event.location = location;
  if (capacity !== undefined) event.capacity = capacity;

  await event.save();
  res.json({ event });
});

// @desc    Delete an event and its RSVPs
// @route   DELETE /api/events/:id
// @access  Private (club_admin of the owning club, or site_admin)
const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found');

  if (!canManageClub(req.user, event.club)) {
    throw new ApiError(403, 'You do not manage this event');
  }

  await RSVP.deleteMany({ event: event._id });
  await event.deleteOne();

  res.json({ message: 'Event removed' });
});

// @desc    Get the attendee list for an event
// @route   GET /api/events/:id/attendees
// @access  Private (club_admin of the owning club, or site_admin)
const getEventAttendees = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found');

  if (!canManageClub(req.user, event.club)) {
    throw new ApiError(403, 'You do not manage this event');
  }

  const attendees = await RSVP.find({ event: event._id, status: 'going' })
    .populate('user', 'name email')
    .sort({ createdAt: 1 });

  res.json({ attendees });
});

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventAttendees,
  canManageClub,
};
