import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { envLoader } from './utils/envLoader';
import { AuthModule } from './auth/auth.module';
import { User, UserSchema } from './users/schemas/user.schema';
import { Challenge, ChallengeSchema } from './challenges/schemas/challenge.schema';
import { Submission, SubmissionSchema } from './submissions/schemas/submission.schema';

envLoader(process.env.APP_ENV || 'dev');

@Module({
  imports: [
    MongooseModule.forRoot(process.env.DATABASE_URL as string),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Challenge.name, schema: ChallengeSchema },
      { name: Submission.name, schema: SubmissionSchema },
    ]),
    AuthModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      playground: true,
      path: '/graphql',
    }),
  ],
})
export class AppModule {}