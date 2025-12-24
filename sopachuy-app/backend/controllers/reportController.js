import Order from '../models/Order.js';
import moment from 'moment';

export const getDailyReport = async (req, res) => {
  try {
    const { date = moment().format('YYYY-MM-DD') } = req.query;
    
    const salesData = await Order.getDailySales(date);
    const orders = await Order.findByStatus('completed');
    
    const todayOrders = orders.filter(order => 
      moment(order.createdAt).format('YYYY-MM-DD') === date
    );

    // Productos más vendidos
    const productSales = {};
    todayOrders.forEach(order => {
      order.items.forEach(item => {
        const productName = item.product?.name || 'Producto desconocido';
        if (!productSales[productName]) {
          productSales[productName] = { quantity: 0, revenue: 0 };
        }
        productSales[productName].quantity += item.quantity;
        productSales[productName].revenue += item.price * item.quantity;
      });
    });

    const topProducts = Object.entries(productSales)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);

    res.json({
      date,
      summary: {
        totalOrders: salesData.total_orders || 0,
        totalSales: salesData.total_sales || 0,
        averageOrderValue: salesData.average_order_value || 0
      },
      topProducts,
      orders: todayOrders
    });
  } catch (error) {
    console.error('Error generando reporte diario:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const allOrders = await Order.findAll();
    const completedOrders = allOrders.filter(order => order.status === 'completed');
    
    let filteredOrders = completedOrders;
    if (startDate && endDate) {
      filteredOrders = completedOrders.filter(order => {
      const orderDate = moment(order.createdAt);
        return orderDate.isBetween(startDate, endDate, 'day', '[]');
      });
    }

    const totalSales = filteredOrders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = filteredOrders.length;
    const averageOrder = totalOrders > 0 ? totalSales / totalOrders : 0;

    // Ventas por día
    const salesByDay = {};
    filteredOrders.forEach(order => {
      const day = moment(order.createdAt).format('YYYY-MM-DD');
      if (!salesByDay[day]) {
        salesByDay[day] = { orders: 0, sales: 0 };
      }
      salesByDay[day].orders += 1;
      salesByDay[day].sales += order.total;
    });

    res.json({
      period: {
        startDate: startDate || moment().startOf('month').format('YYYY-MM-DD'),
        endDate: endDate || moment().format('YYYY-MM-DD')
      },
      summary: {
        totalOrders,
        totalSales,
        averageOrder
      },
      salesByDay: Object.entries(salesByDay).map(([date, data]) => ({
        date,
        ...data
      })).sort((a, b) => a.date.localeCompare(b.date))
    });
  } catch (error) {
    console.error('Error generando reporte de ventas:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
