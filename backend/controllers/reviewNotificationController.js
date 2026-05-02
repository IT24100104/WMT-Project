const ReviewNotification = require('../models/ReviewNotification');
const { createReviewNotification } = require('../services/reviewNotificationService');

const getReviewNotifications = async (req, res) => {
    try {
        const notifications = await ReviewNotification.find({
            $or: [{ targetRole: 'all' }, { targetRole: req.user.role }]
        })
            .populate('createdBy', 'username role')
            .sort({ createdAt: -1 });

        res.json(
            notifications.map((notification) => ({
                ...notification.toObject(),
                isRead: notification.readBy.some((id) => id.equals(req.user.id))
            }))
        );
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createManualReviewNotification = async (req, res) => {
    try {
        const { title, message, type, targetRole } = req.body;

        if (!title || !message) {
            return res.status(400).json({ message: 'Title and message are required' });
        }

        const notification = await createReviewNotification({
            title,
            message,
            type,
            targetRole,
            createdBy: req.user.id
        });

        return res.status(201).json(notification);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const markReviewNotificationAsRead = async (req, res) => {
    try {
        const notification = await ReviewNotification.findById(req.params.id);

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        if (!notification.readBy.some((id) => id.equals(req.user.id))) {
            notification.readBy.push(req.user.id);
            await notification.save();
        }

        return res.json({ message: 'Notification marked as read' });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

const markAllReviewNotificationsAsRead = async (req, res) => {
    try {
        await ReviewNotification.updateMany(
            {
                $or: [{ targetRole: 'all' }, { targetRole: req.user.role }],
                readBy: { $ne: req.user.id }
            },
            { $addToSet: { readBy: req.user.id } }
        );

        return res.json({ message: 'All notifications marked as read' });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const deleteReviewNotification = async (req, res) => {
    try {
        const notification = await ReviewNotification.findById(req.params.id);

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        await notification.deleteOne();
        return res.json({ message: 'Notification deleted successfully' });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getReviewNotifications,
    createManualReviewNotification,
    markReviewNotificationAsRead,
    markAllReviewNotificationsAsRead,
    deleteReviewNotification
};
