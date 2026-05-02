const express = require('express');
const {
    getReviews,
    getReviewById,
    createReview,
    updateReview,
    deleteReview,
    getReviewStats
} = require('../controllers/reviewController');
const { protect, requireAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/stats', getReviewStats);
router.get('/', getReviews);
router.get('/:id', getReviewById);
router.post('/', createReview);
router.patch('/:id', requireAdmin, updateReview);
router.delete('/:id', requireAdmin, deleteReview);

module.exports = router;
