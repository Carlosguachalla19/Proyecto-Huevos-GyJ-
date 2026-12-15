import { Controller, Get, Param, Res, NotFoundException, Inject } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { CaptchaService } from './captcha.service.js';

@ApiTags('CAPTCHA')
@Controller('captcha')
export class CaptchaController {
  constructor(@Inject(CaptchaService) private readonly captchaService: CaptchaService) {}

  @Get('generate')
  @ApiOperation({ summary: 'Generar un nuevo desafío CAPTCHA para autenticación' })
  @ApiResponse({ status: 200, description: 'CAPTCHA generado correctamente' })
  generate() {
    return this.captchaService.generate();
  }

  @Get('image/:id')
  @ApiOperation({ summary: 'Obtener imagen SVG del desafío CAPTCHA' })
  @ApiResponse({ status: 200, description: 'Imagen SVG del CAPTCHA' })
  @ApiResponse({ status: 404, description: 'CAPTCHA expirado o no encontrado' })
  getImage(@Param('id') id: string, @Res() res: Response) {
    const svg = this.captchaService.getSvg(id);
    if (!svg) {
      throw new NotFoundException('CAPTCHA expirado o no encontrado.');
    }
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.send(svg);
  }
}
