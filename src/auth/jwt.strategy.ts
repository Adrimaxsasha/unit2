import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'testsecret',  // ← MISMO QUE AUTH
    });
  }

  async validate(payload: any) {
    // ← ESTO ES LO QUE FALTABA
    return {
      userId: payload.sub,  // ← sub del JWT → userId
      email: payload.email,
      role: payload.role,
    };
  }
}