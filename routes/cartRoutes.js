const express = require('express');
const Cart = require('../models/Cart');

const router = express.Router();

// POST add item to cart
router.post('/', async (req, res) => {
  try {
    const cartItem = await Cart.create(req.body);
    res.status(201).json(cartItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET cart items by username
router.get('/:username', async (req, res) => {
  try {
    const items = await Cart.find({ username: req.params.username })
      .populate('productId')
      .sort({ addedAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update cart item by id
router.put('/:id', async (req, res) => {
  try {
    const item = await Cart.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: 'Cart item not found' });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE remove cart item by id
router.delete('/:id', async (req, res) => {
  try {
    const item = await Cart.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Cart item not found' });
    res.json({ message: 'Cart item deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
