import { Resolver, Query, Args } from '@nestjs/graphql';
import { ChallengesService } from '../challenges/challenges.service';
import * as jwt from 'jsonwebtoken';

@Resolver()
export class GraphqlResolver {
  constructor(private readonly challengesService: ChallengesService) {}

  @Query(() => String)
  hello() {
    return 'GraphQL funcionando';
  }

  @Query(() => [String])
  async categories(@Args('token') token: string) {
    jwt.verify(token, process.env.JWT_SECRET as string);
    return this.challengesService.getCategories();
  }

  @Query(() => [String])
  async challenges(
    @Args('token') token: string,
    @Args('category', { nullable: true }) category?: string,
  ) {
    jwt.verify(token, process.env.JWT_SECRET as string);
    const data = await this.challengesService.getAllChallenges(category);
    return data.map((c: any) => c.title);
  }

  @Query(() => String, { nullable: true })
  async challenge(
    @Args('id') id: string,
    @Args('token') token: string,
  ) {
    jwt.verify(token, process.env.JWT_SECRET as string);
    const data = await this.challengesService.getChallengeById(id);
    return data?.title ?? null;
  }
}