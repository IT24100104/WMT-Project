const express = require('express');
const {
    getReviewNotifications,
    createManualReviewNotification,
    markReviewNotificationAsRead,
    markAllReviewNotificationsAsRead,
    deleteReviewNotification
} = require('../controllers/reviewNotificationController');
const { protect, requireAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getReviewNotifications);
router.post('/', requireAdmin, createManualReviewNotification);
router.patch('/read-all', markAllReviewNotificationsAsRead);
router.patch('/:id/read', markReviewNotificationAsRead);
router.delete('/:id', requireAdmin, deleteReviewNotification);

module.exports = router;
