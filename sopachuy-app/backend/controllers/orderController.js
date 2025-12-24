import Order from '../models/Order.js';

export const getOrders = async (req, res) => {
  try {
    const { status } = req.query;
    
    let orders;
    if (status) {
      orders = await Order.findByStatus(status);
    } else {
      orders = await Order.findAll();
    }
    
    res.json(orders);
  } catch (error) {
    console.error('Error obteniendo pedidos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }
    
    res.json(order);
  } catch (error) {
    console.error('Error obteniendo pedido:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const createOrder = async (req, res) => {
  try {
    const { tableNumber, items, notes, orderType } = req.body;
    const createdBy = req.user.id;
    
    let tableNum = 0;
    if (orderType === 'table') {
      tableNum = parseInt(tableNumber, 10);
      if (!Number.isInteger(tableNum) || tableNum < 1) {
        return res.status(400).json({ error: 'Número de mesa inválido (≥1) para pedidos de mesa' });
      }
    } else if (orderType === 'takeaway') {
      tableNum = 0;
    } else {
      return res.status(400).json({ error: 'Tipo de pedido inválido' });
    }

    const order = await Order.create({
      tableNumber: tableNum,
      items,
      notes: notes?.trim(),
      createdBy,
      orderType
    });
    
    res.status(201).json(order);
  } catch (error) {
    console.error('Error creando pedido:', error);
    if (error.message.includes('Producto no encontrado')) {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const result = await Order.updateStatus(id, status);
    res.json(result);
  } catch (error) {
    console.error('Error actualizando estado del pedido:', error);
    if (error.message === 'Pedido no encontrado' || error.message === 'Estado inválido') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getActiveOrders = async (req, res) => {
  try {
    const activeOrders = await Order.findByStatus('pending');
    const preparingOrders = await Order.findByStatus('preparing');
    const readyOrders = await Order.findByStatus('ready');
    
    const allActiveOrders = [...activeOrders, ...preparingOrders, ...readyOrders];
    res.json(allActiveOrders);
  } catch (error) {
    console.error('Error obteniendo pedidos activos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
