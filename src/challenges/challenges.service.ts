import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Challenge } from './schemas/challenge.schema';
import { Submission } from '../submissions/schemas/submission.schema';

@Injectable()
export class ChallengesService {
  constructor(
    @InjectModel(Challenge.name) private challengeModel: Model<Challenge>,
    @InjectModel(Submission.name) private submissionModel: Model<Submission>,
  ) {}

  // 🔄 TUS MÉTODOS EXISTENTES (sin tocar)
  async getMyChallenges(coderId: string) {
    console.log('🔍 coderId:', coderId);
    const coderObjectId = new Types.ObjectId(coderId);
    const submissions = await this.submissionModel
      .find({ coder: coderObjectId })
      .lean();

    console.log('📋 Submissions:', submissions.length);

    if (submissions.length === 0) {
      return [];
    }

    const challengeIds = submissions.map((s: any) => s.challenge);
    const challenges = await this.challengeModel
      .find({ _id: { $in: challengeIds } })
      .lean();

    const challengeMap = new Map(
      challenges.map((c: any) => [c._id.toString(), c]),
    );

    return submissions.map((submission: any) => {
      const challengeId = submission.challenge.toString();
      const challenge = challengeMap.get(challengeId);

      if (!challenge) return null;

      let status = 'Not Started';
      const subStatus = submission.status?.toLowerCase();
      
      if (subStatus === 'passed') status = 'Completed';
      else if (subStatus === 'failed') status = 'Attempted';

      return {
        _id: challenge._id,
        title: challenge.title,
        description: challenge.description,
        status,
      };
    }).filter(Boolean);
  }

  // 🆕 MÉTODOS NUEVOS PARA GRAPHQL
  async getAllChallenges(category?: string) {
    const filter: any = {};
    if (category) {
      filter.category = category;
    }
    return this.challengeModel.find(filter).lean();
  }

  async getChallengeById(id: string) {
    return this.challengeModel.findById(id).lean();
  }

  async getCategories() {
    return this.challengeModel.distinct('category');
  }
}