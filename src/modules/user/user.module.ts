import { Module } from '@nestjs/common';
import { WalletModule } from '../wallet/wallet.module.js';
import { UserResolver } from './user.resolver.js';

@Module({
  imports: [WalletModule],
  providers: [UserResolver],
})
export class UserModule {}
