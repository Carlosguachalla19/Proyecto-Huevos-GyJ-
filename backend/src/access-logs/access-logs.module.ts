import { Global, Module } from '@nestjs/common';
import { AccessLogsController } from './access-logs.controller.js';
import { AccessLogsService } from './access-logs.service.js';

@Global()
@Module({
  controllers: [AccessLogsController],
  providers: [AccessLogsService],
  exports: [AccessLogsService],
})
export class AccessLogsModule {}
