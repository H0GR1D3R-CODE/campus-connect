const Event = require('../models/Event');
const RSVP = require('../models/RSVP');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');

// @desc    RSVP the current user to an event ("going")
// @route   POST /api/events/:id/rsvp
// @access  Private (student and any authenticated role)
const rsvpToEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found');

  if (event.capacity > 0) {
    const goingCount = await RSVP.countDocuments({ event: event._id, status: 'going' });
    const existing = await RSVP.findOne({ event: event._id, user: req.user._id });
    const alreadyGoing = existing && existing.status === 'going';
    if (!alreadyGoing && goingCount >= event.capacity) {
      throw new ApiError(400, 'This event is at full capacity');
    }
  }

  const rsvp = await RSVP.findOneAndUpdate(
    { event: event._id, user: req.user._id },
    { status: 'going' },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  res.status(201).json({ rsvp });
});

// @desc    Cancel the current user's RSVP to an event
// @route   DELETE /api/events/:id/rsvp
// @access  Private
const cancelRsvp = asyncHandler(async (req, res) => {
  const rsvp = await RSVP.findOne({ event: req.params.id, user: req.user._id });
  if (!rsvp) throw new ApiError(404, 'You have not RSVPed to this event');

  rsvp.status = 'cancelled';
  await rsvp.save();

  res.json({ message: 'RSVP cancelled' });
});

// @desc    List the current user's upcoming and past RSVPs
// @route   GET /api/rsvps/me
// @access  Private
const getMyRsvps = asyncHandler(async (req, res) => {
  const rsvps = await RSVP.find({ user: req.user._id, status: 'going' })
    .populate({
      path: 'event',
      populate: { path: 'club', select: 'name category logoColor' },
    })
    .sort({ createdAt: -1 });

  res.json({ rsvps });
});

module.exports = { rsvpToEvent, cancelRsvp, getMyRsvps };
