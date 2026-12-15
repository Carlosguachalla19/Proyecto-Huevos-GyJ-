import { Controller, Get, Inject, Param, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProduces, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { ReportsService } from './reports.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { JwtPayload } from '../common/interfaces/domain.types.js';

@ApiTags('Reportes PDF')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsController {
  constructor(@Inject(ReportsService) private readonly reportsService: ReportsService) {}

  @Get('sales-pdf')
  @Roles('admin')
  @ApiProduces('application/pdf')
  @ApiOperation({
    summary: 'Descargar reporte ejecutivo en PDF (ventas, stock y bitácora - Solo Admin)',
  })
  async downloadSalesPdf(@Res() res: Response) {
    const buffer = await this.reportsService.generateSalesSummaryPdf();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="reporte_huevos_gyj_${new Date().toISOString().slice(0, 10)}.pdf"`,
    );
    res.send(buffer);
  }

  @Get('order/:id/pdf')
  @Roles('cliente', 'mayorista', 'admin')
  @ApiProduces('application/pdf')
  @ApiOperation({ summary: 'Descargar comprobante PDF de un pedido específico' })
  async downloadOrderReceiptPdf(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Res() res: Response,
  ) {
    const buffer = await this.reportsService.generateOrderReceiptPdf(id, user);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="comprobante_${id}.pdf"`,
    );
    res.send(buffer);
  }
}
