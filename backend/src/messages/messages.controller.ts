import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private prisma: PrismaService) {}

  @Get(':conversationId')
  async findAll(
    @Param('conversationId') conversationId: string,
    @Query('cursor') cursor?: string,
    @Query('take') take = 20
  ) {
    return this.prisma.message.findMany({
      where: { conversationId },
      take: Number(take),
      skip: cursor ? 1 : 0,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      include: { sender: true, persona: true, replyTo: true }
    });
  }
}
