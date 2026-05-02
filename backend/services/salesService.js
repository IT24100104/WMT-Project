const Sale = require('../models/Sale');

class SalesService {
  async createSale(data) {
    // Generate invoiceId (e.g., INV-123456)
    const invoiceId = `INV-${Date.now()}`;

    // Auto-calculate total amount from items
    let amount = 0;
    if (data.items && Array.isArray(data.items) && data.items.length > 0) {
      amount = data.items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.unitPrice)), 0);
    } else if (data.amount !== undefined) {
      amount = Number(data.amount);
    } else {
      throw new Error("Validation Error: Items array with positive quantities must be provided.");
    }

    const sale = new Sale({
      ...data,
      invoiceId,
      amount,
      date: data.date || Date.now()
    });

    return await sale.save();
  }

  async getAllSales(filters = {}) {
    const query = {};

    // Filter transactions by date range
    if (filters.startDate || filters.endDate) {
      query.date = {};
      if (filters.startDate) query.date.$gte = new Date(filters.startDate);
      if (filters.endDate) query.date.$lte = new Date(filters.endDate);
    }

    // Filter by payment status
    if (filters.status) {
      query.status = filters.status;
    }

    // Filter by payment method if needed
    if (filters.paymentMethod) {
      query.paymentMethod = filters.paymentMethod;
    }

    return await Sale.find(query).sort({ date: -1 });
  }

  async getSaleById(id) {
    return await Sale.findById(id);
  }

  async updateSale(id, updateData) {
    if (updateData.items && Array.isArray(updateData.items)) {
      updateData.amount = updateData.items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.unitPrice)), 0);
    }
    return await Sale.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  }

  async deleteSale(id) {
    return await Sale.findByIdAndDelete(id);
  }

  async getSummary(period) {
    const now = new Date();
    let startDate;

    if (period === 'daily') {
      startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
    } else if (period === 'weekly') {
      startDate = new Date();
      startDate.setDate(now.getDate() - 7);
      startDate.setHours(0, 0, 0, 0);
    } else if (period === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
      throw new Error('Invalid period. Must be daily, weekly, or monthly.');
    }

    const transactions = await Sale.find({
      date: { $gte: startDate }
    });

    // Assume we calculate summary from completed transactions, but if requirements don't specify, we sum all 
    // or filter out Refunded? I'll sum those that are not Refunded just to be safe, or just sum all. 
    // Requirements just say "Filter transactions by date, Return totalRevenue, transactionCount"
    const totalRevenue = transactions.reduce((sum, t) => {
      return (t.status === 'Refunded') ? sum : sum + t.amount;
    }, 0);

    const transactionCount = transactions.length;

    return { totalRevenue, transactionCount };
  }
}

module.exports = new SalesService();
