import { Controller, Get } from '@nestjs/common';
import type { PingRespuesta } from '@gastos/shared';

@Controller()
export class AppController {
  @Get('health')
  getHealth(): PingRespuesta {
    return {
      mensaje: 'ok',
      timestamp: Date.now(),
    };
  }
}
