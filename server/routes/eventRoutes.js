const express = require('express');
const { body } = require('express-validator');
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventAttendees,
} = require('../controllers/eventController');
const { rsvpToEvent, cancelRsvp } = require('../controllers/rsvpController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const eventValidators = [
  body('club').notEmpty().withMessage('Club id is required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('date').isISO8601().withMessage('A valid date is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
];

router
  .route('/')
  .get(getEvents)
  .post(protect, authorize('club_admin', 'site_admin'), eventValidators, validate, createEvent);

router
  .route('/:id')
  .get(optionalAuth, getEventById)
  .put(protect, authorize('club_admin', 'site_admin'), updateEvent)
  .delete(protect, authorize('club_admin', 'site_admin'), deleteEvent);

router.get('/:id/attendees', protect, authorize('club_admin', 'site_admin'), getEventAttendees);
router.post('/:id/rsvp', protect, rsvpToEvent);
router.delete('/:id/rsvp', protect, cancelRsvp);

module.exports = router;
