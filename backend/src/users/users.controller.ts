import { Controller, Get, Query, UseGuards, Req, Patch, Body } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private prisma: PrismaService) {}

  @UseGuards(JwtAuthGuard)
  @Get('search')
  async search(@Query('q') query: string) {
    if (!query || query.length < 2) return [];
    
    return this.prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: query } },
          { name: { contains: query } },
        ],
      },
      select: {
        id: true,
        username: true,
        name: true,
        avatarUrl: true,
      },
      take: 10,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Req() req: any) {
    return this.prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { id: true, username: true, email: true, name: true, avatarUrl: true, bio: true }
    });
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async updateMe(@Req() req: any, @Body() dto: any) {
    return this.prisma.user.update({
      where: { id: req.user.userId },
      data: dto,
      select: { id: true, username: true, email: true, name: true, avatarUrl: true, bio: true }
    });
  }
}
