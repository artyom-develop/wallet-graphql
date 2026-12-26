import { Module } from '@nestjs/common';
import { PrismaModule } from '../../core/services/prisma/prisma.module.js';
import { WalletService } from './wallet.service.js';

@Module({
  imports: [PrismaModule],
  providers: [WalletService],
  exports: [WalletService],
})
export class WalletModule {}
