import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateConversationDto } from './dto/conversation.dto';

@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ConversationsController {
  constructor(private prisma: PrismaService) {}

  @Post()
  async create(@Body() dto: CreateConversationDto, @Req() req: any) {
    const userId = req.user.userId;

    // For DIRECT chats, check if it already exists
    if (dto.type === 'DIRECT' && dto.participantIds.length === 1) {
      const otherId = dto.participantIds[0];
      const existing = await this.prisma.conversation.findFirst({
        where: {
          type: 'DIRECT',
          memberships: { some: { userId } },
          AND: { memberships: { some: { userId: otherId } } }
        },
        include: { memberships: { include: { user: true } } }
      });
      if (existing) return existing;
    }

    const conversation = await this.prisma.conversation.create({
      data: {
        type: dto.type,
        name: dto.name,
        memberships: {
          create: [
            { userId, role: 'OWNER' },
            ...dto.participantIds.map(id => ({
              userId: dto.type === 'GROUP' || dto.type === 'DIRECT' ? id : undefined,
              personaId: dto.type === 'AI_DIRECT' ? id : undefined,
              role: 'MEMBER'
            }))
          ]
        }
      },
      include: {
        memberships: { include: { user: true, persona: true } }
      }
    });

    return conversation;
  }

  @Get()
  async findAll(@Req() req: any) {
    const userId = req.user.userId;
    return this.prisma.conversation.findMany({
      where: { memberships: { some: { userId } } },
      include: {
        memberships: { include: { user: true, persona: true } },
        messages: { take: 1, orderBy: { createdAt: 'desc' } }
      }
    });
  }
}
