import { Order } from '../types'
import { Product } from '../types'

export function printOrder(order: Order, products: Product[]) {
  const orderedItems = order.items.map(item => {
    const prod = products.find(p => p.id === item.productId)
    const name = prod ? prod.name : item.product?.name || 'Producto'
    const lineTotal = (item.price || prod?.price || 0) * item.quantity
    return { name, qty: item.quantity, notes: item.specialInstructions || '', price: prod?.price || item.price || 0, lineTotal }
  })

  // const total = orderedItems.reduce((s, it) => s + it.lineTotal, 0)
  // Use stored total to include exact logic at time of sale
  const total = order.total;

  const ticket = `
      <div class="ticket">
        <div class="header">
          <div class="logo">SOPACHUY</div>
          <div>Churrasquería</div>
          <div>Santa Cruz, Bolivia</div>
        </div>

        ${order.orderType === 'takeaway' ? '<div class="takeaway-banner">PARA LLEVAR</div>' : ''}
        ${order.orderType === 'table' ? '<div class="takeaway-banner" style="background: #1e40af;">PARA MESA</div>' : ''}

        <div class="meta">
          <div>Pedido: <strong>${order.id}</strong></div>
          <div>Ficha: <strong>#${order.dailyOrderNumber ?? '-'}</strong></div>
          <div>Fecha: ${new Date(order.createdAt).toLocaleString()}</div>
          <div>${order.orderType === 'takeaway' ? 'Cliente en Barra' : `Mesa: <strong>${order.tableNumber}</strong>`}</div>
        </div>

        <div class="divider"></div>

        <table>
          <tbody>
            ${orderedItems.map(it => `
              <tr>
                <td class="qty">${it.qty}</td>
                <td>
                  ${it.name}
                  ${it.notes ? `<br/><i style=\"font-size:10px\">(${it.notes})</i>` : ''}
                </td>
                <td class="price">${it.lineTotal.toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="divider"></div>

        <div class="totals">
          <div class="row grand-total">
            <span>TOTAL</span>
            <span>Bs. ${total.toFixed(2)}</span>
          </div>
        </div>

        <div class="payment-info">
          <div class="row">
            <span>Método de Pago:</span>
            <span style="text-transform: uppercase; font-weight: bold">${order.paymentMethod === 'qr' ? 'QR Transferencia' : 'Efectivo'}</span>
          </div>
          ${order.paymentMethod === 'cash' ? `
            <div class="row">
              <span>Recibido:</span>
              <span>Bs. ${(order.amountPaid || 0).toFixed(2)}</span>
            </div>
            <div class="row">
              <span>Cambio:</span>
              <span>Bs. ${(order.change || 0).toFixed(2)}</span>
            </div>
          ` : ''}
        </div>

        ${order.paymentMethod === 'qr' ? `
          <div class="qr-placeholder">
             <p style="font-size:10px; margin-bottom:4px">Pagado con QR</p>
             <div style="border: 1px solid #000; width: 60px; height: 60px; margin: 0 auto; display:flex; align-items:center; justify-content:center; font-size:9px;">QR PAGADO</div>
          </div>
        ` : ''}

        <div class="divider"></div>
        <div style="text-align: center; font-size: 10px;">
          ¡Gracias por su preferencia!
        </div>
      </div>
  `

  const html = `
  <html>
    <head>
      <meta charset=\"utf-8\" />
      <title>Comanda ${order.id}</title>
      <style>
        body { font-family: 'Courier New', monospace; padding: 0; margin: 0; width: 80mm; font-size: 12px; color: #000; }
        .ticket { width: 100%; max-width: 80mm; padding: 10px; box-sizing: border-box; }
        .header { text-align: center; margin-bottom: 10px; }
        .logo { font-size: 20px; font-weight: bold; margin-bottom: 5px; }
        .meta { font-size: 12px; margin-bottom: 4px; }
        .divider { border-top: 1px dashed #000; margin: 10px 0; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
        td, th { text-align: left; padding: 2px 0; vertical-align: top; }
        .qty { width: 25px; font-weight: bold; }
        .price { text-align: right; white-space: nowrap; }
        .totals { margin-top: 5px; }
        .row { display: flex; justify-between; margin-bottom: 2px; }
        .grand-total { font-size: 16px; font-weight: bold; margin-top: 5px; }
        .takeaway-banner { background: #000; color: #fff; text-align: center; font-weight: bold; font-size: 14px; padding: 4px; margin-bottom: 10px; -webkit-print-color-adjust: exact; }
        .payment-info { margin-top: 10px; font-size: 11px; }
        .qr-placeholder { text-align: center; margin-top: 10px; }
        .qr-placeholder img { width: 100px; height: 100px; }
        .page-break { page-break-before: always; break-before: page; }
        @media print {
          @page { margin: 0; size: 80mm auto; }
          body { margin: 0; }
        }
      </style>
    </head>
    <body>
      ${ticket}
      <div class=\"page-break\"></div>
      ${ticket}
    </body>
  </html>
  `

  const w = window.open('', '_blank', 'width=400,height=600')
  if (w) {
    w.document.open()
    w.document.write(html)
    w.document.close()
    w.focus()
    setTimeout(() => {
      try { w.print(); } catch (e) { console.error('print failed', e) }
    }, 300)
  } else {
    alert('No se pudo abrir la ventana de impresión. Revisa el popup blocker.');
  }
}

export default printOrder
