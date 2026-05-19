import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async saveMessage(conversationId: string, senderId: string, content: string) {
    return this.prisma.message.create({
      data: {
        conversationId,
        senderId,
        content,
      },
      include: {
        sender: {
          select: { id: true, username: true, name: true, avatarUrl: true }
        }
      }
    });
  }

  async getConversationMembers(conversationId: string) {
    return this.prisma.membership.findMany({
      where: { conversationId },
      select: { userId: true, personaId: true }
    });
  }
}
