import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ChallengesService } from './challenges.service';

@Controller('challenges')
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) {}

  @UseGuards(AuthGuard('jwt'))
@Get('my')
async getMyChallenges(@Request() req: any) {
  console.log('🔍 req.user completo:', req.user);
  console.log('🔍 req.user.userId:', req.user?.userId);
  return this.challengesService.getMyChallenges(req.user.userId);
}
}