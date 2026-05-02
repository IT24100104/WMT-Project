const mongoose = require('mongoose');

const saleItemSchema = new mongoose.Schema({
  productId: { type: String },
  description: { type: String, required: true },
  quantity: { type: Number, required: true, min: [1, 'Quantity must be greater than 0'] },
  unitPrice: { type: Number, required: true }
});

const saleSchema = new mongoose.Schema({
  invoiceId: { type: String, required: true, unique: true },
  date: { type: Date, default: Date.now },
  customerId: { type: String, required: true },
  customerName: { type: String, required: true },
  amount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['Completed', 'Pending', 'Refunded'], required: true },
  paymentMethod: { type: String, enum: ['Cash', 'Card', 'Digital'], required: true },
  items: [saleItemSchema]
});

module.exports = mongoose.model('Sale', saleSchema);
