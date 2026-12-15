const express = require('express');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const router = express.Router();

// GET all orders
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET orders by username
router.get('/:username', async (req, res) => {
  try {
    const orders = await Order.find({ username: req.params.username }).sort({
      createdAt: -1,
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST place an order (uses user's cart if items are not passed directly)
router.post('/', async (req, res) => {
  try {
    const { username } = req.body;
    if (!username || !username.trim()) {
      return res.status(400).json({ message: 'Username is required' });
    }

    let orderItems = req.body.items;
    const fromCart = !Array.isArray(orderItems);

    if (fromCart) {
      const cartItems = await Cart.find({ username: username.trim() }).populate('productId');
      const validCartItems = cartItems.filter((item) => item.productId);

      if (validCartItems.length === 0) {
        return res.status(400).json({ message: 'Cart is empty' });
      }

      for (const item of validCartItems) {
        if (item.productId.stock < item.quantity) {
          return res.status(400).json({
            message: `Not enough stock for ${item.productId.productName}`,
          });
        }
      }

      for (const item of validCartItems) {
        await Product.findByIdAndUpdate(item.productId._id, {
          $inc: { stock: -item.quantity },
        });
      }

      orderItems = validCartItems.map((item) => ({
        productId: item.productId._id,
        productName: item.productId.productName,
        price: item.productId.price,
        quantity: item.quantity,
      }));

      await Cart.deleteMany({ username: username.trim() });
    }

    const totalAmount = orderItems.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );

    const order = await Order.create({
      username: username.trim(),
      items: orderItems,
      totalAmount,
      status: req.body.status || 'Pending',
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update order status by id
router.put('/:id', async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { returnDocument: 'after', runValidators: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE order by id
router.delete('/:id', async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
