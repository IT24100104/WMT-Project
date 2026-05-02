const express = require('express');
const router = express.Router();
const salesController = require('../controllers/salesController');

// Summary endpoints expects period as daily, weekly, monthly
router.get('/summary/:period', salesController.getSummary);

// Transactions specific endpoint, allows query params for filters
router.get('/transactions', salesController.getTransactions);

// CRUD endpoints
router.post('/', salesController.createSale);
router.get('/', salesController.getAllSales);
router.get('/:id', salesController.getSaleById);
router.put('/:id', salesController.updateSale);
router.delete('/:id', salesController.deleteSale);

module.exports = router;
