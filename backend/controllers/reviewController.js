const Review = require('../models/Review');
const { createReviewNotification } = require('../services/reviewNotificationService');

const getReviews = async (req, res) => {
    try {
        const { status, search } = req.query;
        const filter = {};

        if (status && status !== 'All') {
            filter.status = status;
        }

        if (search) {
            filter.$or = [
                { customerName: { $regex: search, $options: 'i' } },
                { customerEmail: { $regex: search, $options: 'i' } },
                { comment: { $regex: search, $options: 'i' } }
            ];
        }

        const reviews = await Review.find(filter)
            .populate('createdBy', 'username role')
            .sort({ createdAt: -1 });

        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getReviewById = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id).populate('createdBy', 'username role');

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        return res.json(review);
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

const createReview = async (req, res) => {
    try {
        const { customerName, customerEmail, rating, category, comment } = req.body;
        const ratingValue = Number(rating);

        if (!customerName || !rating || !comment) {
            return res.status(400).json({ message: 'Customer name, rating and comment are required' });
        }

        if (!Number.isInteger(ratingValue) || ratingValue < 1 || ratingValue > 5) {
            return res.status(400).json({ message: 'Rating must be a number from 1 to 5' });
        }

        const review = await Review.create({
            customerName: customerName.trim(),
            customerEmail,
            rating: ratingValue,
            category,
            comment: comment.trim(),
            createdBy: req.user.id
        });

        const isLowRating = ratingValue <= 2;

        await createReviewNotification({
            title: isLowRating ? 'Urgent low rating review' : 'New review submitted',
            message: `${customerName.trim()} submitted a ${ratingValue}-star review.`,
            type: isLowRating ? 'warning' : 'review',
            targetRole: 'admin',
            createdBy: req.user.id,
            review: review._id
        });

        return res.status(201).json(await review.populate('createdBy', 'username role'));
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const updateReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        const previousStatus = review.status;
        const allowedFields = ['customerName', 'customerEmail', 'rating', 'category', 'comment', 'status'];
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                review[field] = req.body[field];
            }
        });

        await review.save();

        if (req.body.status && req.body.status !== previousStatus) {
            await createReviewNotification({
                title: 'Review status updated',
                message: `${review.customerName}'s review is now ${review.status}.`,
                type: review.status === 'Approved' ? 'success' : 'warning',
                targetRole: 'all',
                createdBy: req.user.id,
                review: review._id
            });
        }

        return res.json(await review.populate('createdBy', 'username role'));
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

const deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        await review.deleteOne();
        return res.json({ message: 'Review deleted successfully' });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const getReviewStats = async (req, res) => {
    try {
        const [statusCounts, average] = await Promise.all([
            Review.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
            Review.aggregate([{ $group: { _id: null, rating: { $avg: '$rating' }, total: { $sum: 1 } } }])
        ]);

        const statuses = { Pending: 0, Approved: 0, Rejected: 0 };
        const statusMap = {
            pending: 'Pending',
            approved: 'Approved',
            rejected: 'Rejected'
        };

        statusCounts.forEach((item) => {
            const statusKey = statusMap[String(item._id).toLowerCase()];
            if (statusKey) {
                statuses[statusKey] += item.count;
            }
        });

        return res.json({
            total: average[0]?.total || 0,
            averageRating: Number((average[0]?.rating || 0).toFixed(1)),
            statuses
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getReviews,
    getReviewById,
    createReview,
    updateReview,
    deleteReview,
    getReviewStats
};
