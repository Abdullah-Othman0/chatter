import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (user && (await bcrypt.compare(pass, user.passwordHash))) {
      const { passwordHash, ...result } = user;
      return result;
    }
    return null;
  }

  async generateRefreshToken(userId: string) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    const token = await this.prisma.refreshToken.create({
      data: {
        userId,
        token: Math.random().toString(36).substring(2) + Date.now().toString(36),
        expiresAt,
      },
    });

    return token.token;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id, username: user.username };
    const refreshToken = await this.generateRefreshToken(user.id);
    
    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: refreshToken,
      user,
    };
  }

  async refresh(token: string) {
    const refreshToken = await this.prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!refreshToken || refreshToken.expiresAt < new Date()) {
      if (refreshToken) {
        await this.prisma.refreshToken.delete({ where: { id: refreshToken.id } });
      }
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Reuse the refresh token or rotate it? Let's rotate it.
    await this.prisma.refreshToken.delete({ where: { id: refreshToken.id } });
    const newRefreshToken = await this.generateRefreshToken(refreshToken.userId);

    const payload = { 
      email: refreshToken.user.email, 
      sub: refreshToken.user.id, 
      username: refreshToken.user.username 
    };

    const { passwordHash, ...userResult } = refreshToken.user;

    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: newRefreshToken,
      user: userResult,
    };
  }
}
