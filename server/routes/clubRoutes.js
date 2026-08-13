const express = require('express');
const { body } = require('express-validator');
const {
  getClubs,
  getClubById,
  createClub,
  updateClub,
  deleteClub,
} = require('../controllers/clubController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router
  .route('/')
  .get(getClubs)
  .post(
    protect,
    authorize('site_admin'),
    [
      body('name').trim().notEmpty().withMessage('Club name is required'),
      body('category').notEmpty().withMessage('Category is required'),
      body('description').trim().notEmpty().withMessage('Description is required'),
    ],
    validate,
    createClub
  );

router
  .route('/:id')
  .get(getClubById)
  .put(protect, authorize('site_admin', 'club_admin'), updateClub)
  .delete(protect, authorize('site_admin'), deleteClub);

module.exports = router;
