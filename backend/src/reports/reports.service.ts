import {
  Injectable,
  Inject,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { DataStoreService } from '../common/store/data-store.service.js';
import { JwtPayload } from '../common/interfaces/domain.types.js';

@Injectable()
export class ReportsService {
  constructor(@Inject(DataStoreService) private readonly store: DataStoreService) {}

  async generateSalesSummaryPdf(): Promise<Buffer> {
    const orders = this.store.getOrders();
    const products = this.store.getProducts().filter((p) => !p.isDeleted);
    const users = this.store.getUsers().filter((u) => !u.isDeleted);
    const logs = this.store.getAccessLogs();

    const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
    const totalEggs = orders.reduce(
      (s, o) => s + o.items.reduce((acc, it) => acc + it.totalEggs, 0),
      0,
    );

    const productTotals = new Map<string, { name: string; eggs: number; revenue: number }>();
    for (const p of products) {
      productTotals.set(p.id, {
        name: p.name.split('-')[0].trim(),
        eggs: 0,
        revenue: 0,
      });
    }
    for (const o of orders) {
      for (const item of o.items) {
        const cur = productTotals.get(item.productId) || {
          name: item.product.name.split('-')[0].trim(),
          eggs: 0,
          revenue: 0,
        };
        cur.eggs += item.totalEggs;
        cur.revenue += item.subtotal;
        productTotals.set(item.productId, cur);
      }
    }

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 45, size: 'A4' });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header Banner
      doc.rect(0, 0, doc.page.width, 88).fill('#1c1917');
      doc
        .fillColor('#f59e0b')
        .font('Helvetica-Bold')
        .fontSize(20)
        .text('HUEVOS GyJ', 45, 24);
      doc
        .fillColor('#ffffff')
        .font('Helvetica')
        .fontSize(10)
        .text(
          'Reporte Ejecutivo de Ventas, Inventario y Auditoría de Accesos',
          45,
          50,
        );
      doc
        .fillColor('#d6d3d1')
        .fontSize(8.5)
        .text(
          `Emitido: ${new Date().toLocaleString('es-BO')}`,
          45,
          65,
        );

      doc.moveDown(3);
      doc.y = 108;

      // KPIs Summary Box
      doc
        .fillColor('#1c1917')
        .font('Helvetica-Bold')
        .fontSize(12)
        .text('1. Resumen General', 45, doc.y);
      doc.moveDown(0.5);

      const boxY = doc.y;
      doc
        .roundedRect(45, boxY, doc.page.width - 90, 68, 6)
        .fillAndStroke('#fffbeb', '#fde68a');

      doc.fillColor('#78350f').font('Helvetica-Bold').fontSize(9);
      doc.text('INGRESOS TOTALES', 62, boxY + 14);
      doc.text('PEDIDOS', 195, boxY + 14);
      doc.text('HUEVOS VENDIDOS', 290, boxY + 14);
      doc.text('CLIENTES / LOGS', 425, boxY + 14);

      doc.fillColor('#1c1917').font('Helvetica-Bold').fontSize(13);
      doc.text(`Bs. ${totalRevenue.toFixed(2)}`, 62, boxY + 32);
      doc.text(`${orders.length}`, 195, boxY + 32);
      doc.text(`${totalEggs.toLocaleString('es-BO')} uds`, 290, boxY + 32);
      doc.text(`${users.length} usr / ${logs.length} ev`, 425, boxY + 32);

      doc.y = boxY + 88;

      // Section 2: Sales by Product
      doc
        .fillColor('#1c1917')
        .font('Helvetica-Bold')
        .fontSize(12)
        .text('2. Desempeño por Producto e Inventario', 45, doc.y);
      doc.moveDown(0.5);

      let tableY = doc.y;
      doc.rect(45, tableY, doc.page.width - 90, 20).fill('#f5f5f4');
      doc
        .fillColor('#44403c')
        .font('Helvetica-Bold')
        .fontSize(8.5)
        .text('Producto', 52, tableY + 6)
        .text('Stock (Maples)', 290, tableY + 6)
        .text('Huevos Vendidos', 385, tableY + 6)
        .text('Ingresos (Bs.)', 475, tableY + 6);

      tableY += 22;
      doc.font('Helvetica').fontSize(8.5);
      for (const prod of products) {
        const stats = productTotals.get(prod.id) || { eggs: 0, revenue: 0 };
        doc
          .fillColor('#1c1917')
          .text(prod.name.split('-')[0].trim().slice(0, 42), 52, tableY + 4)
          .text(`${prod.stockMaples}`, 290, tableY + 4)
          .text(`${stats.eggs}`, 385, tableY + 4)
          .text(`Bs. ${stats.revenue.toFixed(2)}`, 475, tableY + 4);
        doc
          .moveTo(45, tableY + 18)
          .lineTo(doc.page.width - 45, tableY + 18)
          .stroke('#e7e5e4');
        tableY += 20;
      }

      doc.y = tableY + 16;

      // Section 3: Recent Orders
      if (doc.y > 620) doc.addPage();
      doc
        .fillColor('#1c1917')
        .font('Helvetica-Bold')
        .fontSize(12)
        .text('3. Últimos Pedidos Registrados', 45, doc.y);
      doc.moveDown(0.5);

      tableY = doc.y;
      doc.rect(45, tableY, doc.page.width - 90, 20).fill('#f5f5f4');
      doc
        .fillColor('#44403c')
        .font('Helvetica-Bold')
        .fontSize(8.5)
        .text('N° Pedido', 52, tableY + 6)
        .text('Cliente', 130, tableY + 6)
        .text('Tipo', 295, tableY + 6)
        .text('Estado', 375, tableY + 6)
        .text('Total', 475, tableY + 6);

      tableY += 22;
      doc.font('Helvetica').fontSize(8.5);
      for (const ord of orders.slice(0, 10)) {
        if (tableY > 750) {
          doc.addPage();
          tableY = 50;
        }
        doc
          .fillColor('#1c1917')
          .text(ord.orderNumber, 52, tableY + 4)
          .text(ord.customerName.slice(0, 28), 130, tableY + 4)
          .text(ord.customerType === 'mayorista_negocio' ? 'Mayorista' : 'Hogar', 295, tableY + 4)
          .text(ord.status.replace('_', ' '), 375, tableY + 4)
          .text(`Bs. ${ord.total.toFixed(2)}`, 475, tableY + 4);
        doc
          .moveTo(45, tableY + 18)
          .lineTo(doc.page.width - 45, tableY + 18)
          .stroke('#e7e5e4');
        tableY += 20;
      }

      doc.y = tableY + 16;

      // Section 4: Access Logs Audit
      if (doc.y > 640) doc.addPage();
      doc
        .fillColor('#1c1917')
        .font('Helvetica-Bold')
        .fontSize(12)
        .text('4. Bitácora Reciente de Accesos (Ingresos y Salidas)', 45, doc.y);
      doc.moveDown(0.5);

      tableY = doc.y;
      doc.rect(45, tableY, doc.page.width - 90, 20).fill('#f5f5f4');
      doc
        .fillColor('#44403c')
        .font('Helvetica-Bold')
        .fontSize(8.5)
        .text('Usuario', 52, tableY + 6)
        .text('Evento', 195, tableY + 6)
        .text('IP', 255, tableY + 6)
        .text('Navegador', 350, tableY + 6)
        .text('Fecha / Hora', 455, tableY + 6);

      tableY += 22;
      doc.font('Helvetica').fontSize(8);
      if (logs.length === 0) {
        doc
          .fillColor('#78716c')
          .text('No hay eventos de acceso registrados todavía.', 52, tableY + 4);
      } else {
        for (const log of logs.slice(0, 10)) {
          if (tableY > 750) {
            doc.addPage();
            tableY = 50;
          }
          doc
            .fillColor('#1c1917')
            .text(log.usuario.slice(0, 24), 52, tableY + 4)
            .text(log.evento.toUpperCase(), 195, tableY + 4)
            .text(log.ip.slice(0, 16), 255, tableY + 4)
            .text(log.browser.slice(0, 18), 350, tableY + 4)
            .text(`${log.fecha} ${log.hora}`, 455, tableY + 4);
          doc
            .moveTo(45, tableY + 18)
            .lineTo(doc.page.width - 45, tableY + 18)
            .stroke('#e7e5e4');
          tableY += 20;
        }
      }

      doc.end();
    });
  }

  async generateOrderReceiptPdf(orderId: string, currentUser: JwtPayload): Promise<Buffer> {
    const order = this.store.getOrders().find((o) => o.id === orderId);
    if (!order) {
      throw new NotFoundException('Pedido no encontrado.');
    }
    if (currentUser.role !== 'admin' && order.userId !== currentUser.sub) {
      throw new ForbiddenException('No tienes permiso para descargar este recibo.');
    }

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 45, size: 'A4' });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.rect(0, 0, doc.page.width, 82).fill('#1c1917');
      doc
        .fillColor('#f59e0b')
        .font('Helvetica-Bold')
        .fontSize(20)
        .text('HUEVOS GyJ', 45, 22);
      doc
        .fillColor('#ffffff')
        .font('Helvetica')
        .fontSize(10)
        .text(`Comprobante Oficial de Compra • Pedido ${order.orderNumber}`, 45, 48);

      doc.y = 104;
      doc.fillColor('#1c1917').font('Helvetica-Bold').fontSize(11).text('Datos del Pedido', 45);
      doc.moveDown(0.4);

      doc.font('Helvetica').fontSize(9.5);
      doc.text(`N° de Pedido: ${order.orderNumber}`);
      doc.text(`Fecha y Hora: ${order.date}`);
      doc.text(`Cliente: ${order.customerName} (${order.customerPhone})`);
      doc.text(`Dirección de Entrega: ${order.deliveryAddress} — ${order.zoneName}`);
      doc.text(
        `Método de Pago: ${order.paymentMethod === 'qr_transferencia' ? 'Pago QR / Transferencia' : 'Efectivo al recibir'}`,
      );
      if (order.notes) {
        doc.text(`Indicaciones: ${order.notes}`);
      }

      doc.moveDown(1.2);
      doc.font('Helvetica-Bold').fontSize(11).text('Detalle de Productos');
      doc.moveDown(0.5);

      let y = doc.y;
      doc.rect(45, y, doc.page.width - 90, 20).fill('#f5f5f4');
      doc
        .fillColor('#44403c')
        .font('Helvetica-Bold')
        .fontSize(8.5)
        .text('Producto / Presentación', 52, y + 6)
        .text('Cant.', 315, y + 6)
        .text('Huevos', 370, y + 6)
        .text('Subtotal', 465, y + 6);

      y += 22;
      doc.font('Helvetica').fontSize(9);
      for (const item of order.items) {
        doc
          .fillColor('#1c1917')
          .text(
            `${item.product.name.split('-')[0].trim()} - ${item.selectedTier.name}`.slice(0, 48),
            52,
            y + 4,
          )
          .text(`${item.quantity}`, 315, y + 4)
          .text(`${item.totalEggs} uds`, 370, y + 4)
          .text(`Bs. ${item.subtotal.toFixed(2)}`, 465, y + 4);
        doc
          .moveTo(45, y + 18)
          .lineTo(doc.page.width - 45, y + 18)
          .stroke('#e7e5e4');
        y += 22;
      }

      doc.y = y + 15;
      doc.font('Helvetica').fontSize(10);
      doc.text(`Subtotal: Bs. ${order.subtotal.toFixed(2)}`, 360);
      doc.text(
        `Entrega a domicilio: ${order.deliveryFee === 0 ? 'GRATIS' : `Bs. ${order.deliveryFee.toFixed(2)}`}`,
        360,
      );
      doc
        .font('Helvetica-Bold')
        .fontSize(13)
        .fillColor('#b45309')
        .text(`TOTAL PAGADO: Bs. ${order.total.toFixed(2)}`, 360);

      doc.end();
    });
  }
}
