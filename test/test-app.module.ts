import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { rootMongooseTestModule } from './utils/test-db';

import { AuthModule } from '../src/auth/auth.module';
import { ChallengesModule } from '../src/challenges/challenges.module';
import { User, UserSchema } from '../src/users/schemas/user.schema';
import { Challenge, ChallengeSchema } from '../src/challenges/schemas/challenge.schema';
import { Submission, SubmissionSchema } from '../src/submissions/schemas/submission.schema';

@Module({
  imports: [
    rootMongooseTestModule(),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Challenge.name, schema: ChallengeSchema },
      { name: Submission.name, schema: SubmissionSchema },
    ]),
    AuthModule,
    ChallengesModule,
  ],
})
export class TestAppModule {}