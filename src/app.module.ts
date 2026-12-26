import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { AppResolver } from './app.resolver.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { WalletService } from './wallet.service.js';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      includeStacktraceInErrorResponses: false,
      formatError(error) {
        if (error.extensions?.code !== 'INTERNAL_SERVER_ERROR') return error;
        return {
          message: 'Internal server error',
          path: error.path,
          extensions: { code: 'INTERNAL_SERVER_ERROR' },
        };
      },
      playground: false,
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
    }),
    PrismaModule,
  ],
  providers: [AppResolver, WalletService],
})
export class AppModule {}
