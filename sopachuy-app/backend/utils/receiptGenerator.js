export const generateReceipt = (order) => {
  const receipt = `
CHURRASQUERÍA SOPACHUY
===============================
Comanda #${order.id.slice(-8)}
Mesa: ${order.tableNumber}
Fecha: ${new Date(order.createdAt).toLocaleDateString()}
Hora: ${new Date(order.createdAt).toLocaleTimeString()}
===============================

${order.items.map(item => 
  `${item.quantity}x ${item.product?.name || 'Producto'} - Bs. ${(item.price * item.quantity).toFixed(2)}`
).join('\n')}

${order.notes ? `\nNotas: ${order.notes}\n` : ''}
===============================
TOTAL: Bs. ${order.total.toFixed(2)}

Estado: ${getStatusText(order.status)}
Atendido por: ${order.created_by_name || 'Sistema'}
===============================
¡Gracias por su preferencia!
  `.trim();

  return receipt;
};

const getStatusText = (status) => {
  const statusMap = {
    'pending': 'Pendiente',
    'preparing': 'En preparación',
    'ready': 'Listo para servir',
    'completed': 'Completado',
    'cancelled': 'Cancelado'
  };
  return statusMap[status] || status;
};

export const generateSalesReport = (reportData) => {
  const report = `
REPORTE DE VENTAS - SOPACHUY
===============================
Período: ${reportData.period.startDate} a ${reportData.period.endDate}
Generado: ${new Date().toLocaleDateString()}
===============================

RESUMEN:
- Total Pedidos: ${reportData.summary.totalOrders}
- Ventas Totales: Bs. ${reportData.summary.totalSales.toFixed(2)}
- Ticket Promedio: Bs. ${reportData.summary.averageOrder.toFixed(2)}

VENTAS POR DÍA:
${reportData.salesByDay.map(day => 
  `${day.date}: ${day.orders} pedidos - Bs. ${day.sales.toFixed(2)}`
).join('\n')}
===============================
  `.trim();

  return report;
};