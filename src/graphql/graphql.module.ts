import { Module } from "@nestjs/common";
import { GraphQLModule } from "@nestjs/graphql";
import { ApolloDriver, ApolloDriverConfig } from "@nestjs/apollo";
import { ChallengesModule } from "../challenges/challenges.module";
import { GraphqlResolver } from "./graphql.resolver";

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      playground: true,
      path: "/graphql",
    }),
    ChallengesModule,
  ],
  providers: [GraphqlResolver],
})
export class AppGraphqlModule {}
