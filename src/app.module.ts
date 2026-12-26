import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { HealthModule } from './modules/health/health.module.js';
import { UserModule } from './modules/user/user.module.js';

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
    HealthModule,
    UserModule,
  ],
})
export class AppModule {}
