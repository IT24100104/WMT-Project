const salesService = require('../services/salesService');

class SalesController {
  async createSale(req, res) {
    try {
      const sale = await salesService.createSale(req.body);
      res.status(201).json(sale);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async getAllSales(req, res) {
    try {
      const sales = await salesService.getAllSales(req.query);
      res.status(200).json(sales);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async getTransactions(req, res) {
    try {
      const sales = await salesService.getAllSales(req.query);
      res.status(200).json(sales);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async getSaleById(req, res) {
    try {
      const sale = await salesService.getSaleById(req.params.id);
      if (!sale) return res.status(404).json({ message: 'Sale transaction not found' });
      res.status(200).json(sale);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async updateSale(req, res) {
    try {
      const sale = await salesService.updateSale(req.params.id, req.body);
      if (!sale) return res.status(404).json({ message: 'Sale transaction not found' });
      res.status(200).json(sale);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async deleteSale(req, res) {
    try {
      const sale = await salesService.deleteSale(req.params.id);
      if (!sale) return res.status(404).json({ message: 'Sale transaction not found' });
      res.status(200).json({ message: 'Sale deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async getSummary(req, res) {
    try {
      const { period } = req.params;
      const summary = await salesService.getSummary(period);
      res.status(200).json(summary);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
}

module.exports = new SalesController();
