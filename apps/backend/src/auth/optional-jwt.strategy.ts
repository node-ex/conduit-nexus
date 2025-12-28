import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from './auth.service';

interface JwtPayload {
  sub: number;
  username: string;
  email: string;
}

@Injectable()
export class OptionalJwtStrategy extends PassportStrategy(Strategy, 'jwt-optional') {
  constructor(private readonly authService: AuthService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderWithScheme('Token'),
      ignoreExpiration: false,
      secretOrKey: process.env['SESSION_SECRET'] || 'conduit-secret-key',
    });
  }

  async validate(payload: JwtPayload) {
    if (!payload) {
      return null;
    }
    return this.authService.validateUser(payload.sub);
  }
}
