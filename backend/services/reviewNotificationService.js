const ReviewNotification = require('../models/ReviewNotification');

const createReviewNotification = async ({
    title,
    message,
    type = 'info',
    targetRole = 'all',
    createdBy,
    review
}) => {
    return ReviewNotification.create({
        title,
        message,
        type,
        targetRole,
        createdBy,
        review
    });
};

module.exports = { createReviewNotification };
