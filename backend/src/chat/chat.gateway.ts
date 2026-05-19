import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { AiService } from '../ai/ai.service';
import { PrismaService } from '../prisma/prisma.service';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;
  private logger: Logger = new Logger('ChatGateway');

  constructor(
    private chatService: ChatService,
    private aiService: AiService,
    private prisma: PrismaService
  ) {}

  afterInit(server: Server) {
    this.logger.log('Socket.io Gateway Initialized');
  }

  handleConnection(client: Socket) {
    const token = client.handshake.auth?.token;
    this.logger.log(`Client connected: ${client.id} (Token present: ${!!token})`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('room:join')
  handleJoinRoom(@MessageBody() conversationId: string, @ConnectedSocket() client: Socket) {
    this.logger.log(`Client ${client.id} joining room: ${conversationId}`);
    client.join(conversationId);
  }

  @SubscribeMessage('typing:start')
  handleTypingStart(
    @MessageBody() data: { conversationId: string; username: string },
    @ConnectedSocket() client: Socket
  ) {
    this.logger.log(`Typing start from ${data.username} in ${data.conversationId}`);
    client.to(data.conversationId).emit('typing:status', { 
      username: data.username, 
      isTyping: true 
    });
  }

  @SubscribeMessage('typing:stop')
  handleTypingStop(
    @MessageBody() data: { conversationId: string; username: string },
    @ConnectedSocket() client: Socket
  ) {
    this.logger.log(`Typing stop from ${data.username} in ${data.conversationId}`);
    client.to(data.conversationId).emit('typing:status', { 
      username: data.username, 
      isTyping: false 
    });
  }

  @SubscribeMessage('message:send')
  async handleMessage(
    @MessageBody() data: { conversationId: string; senderId: string; content: string },
    @ConnectedSocket() client: Socket
  ) {
    this.logger.log(`Message received from ${data.senderId} in ${data.conversationId}: ${data.content.substring(0, 20)}...`);
    try {
      const message = await this.chatService.saveMessage(
        data.conversationId,
        data.senderId,
        data.content
      );

      this.server.to(data.conversationId).emit('message:new', message);
      this.logger.log(`Message saved and broadcasted: ${message.id}`);

      // Check if there are AI Personas in this conversation to respond
      const conversation = await this.prisma.conversation.findUnique({
        where: { id: data.conversationId },
        include: { memberships: { include: { persona: true } } }
      });

      if (!conversation) {
        this.logger.warn(`Conversation ${data.conversationId} not found`);
        return;
      }

      const aiMembers = conversation.memberships.filter((m: any) => m.personaId && m.persona);
      this.logger.log(`Found ${aiMembers.length} AI members in conversation`);

      for (const ai of aiMembers) {
        const persona = ai.persona!;
        const isMentioned = data.content.includes(`@${persona.name}`);
        const isDirect = conversation.type === 'AI_DIRECT' || conversation.type === 'DIRECT'; 

        if (isDirect || isMentioned || ai.alwaysRespond) {
          this.logger.log(`Triggering AI response for ${persona.name}`);
          this.handleAiStreamingResponse(data.conversationId, persona.id, data.content);
        }
      }

      return message;
    } catch (error) {
      this.logger.error(`Error handling message: ${error.message}`, error.stack);
      throw error;
    }
  }

  private async handleAiStreamingResponse(conversationId: string, personaId: string, userMessage: string) {
    this.logger.log(`Triggering AI Streaming Response for Persona ${personaId}`);
    
    try {
      const persona = await this.prisma.persona.findUnique({ where: { id: personaId } });
      if (!persona) return;

      let fullContent = '';
      const tempId = `ai-${Date.now()}`;

      await this.aiService.getStreamingResponse(userMessage, persona.systemPrompt, async (token) => {
        fullContent += token;
        // Emit chunk to client
        this.server.to(conversationId).emit('ai:stream:chunk', {
          tempId,
          token,
          personaId,
          conversationId
        });
      });

      // Save final message
      const aiMessage = await this.prisma.message.create({
        data: {
          conversationId,
          personaId,
          content: fullContent,
        },
        include: {
          persona: { select: { id: true, name: true, avatarUrl: true } }
        }
      });

      // Signal done and send final payload
      this.server.to(conversationId).emit('message:new', aiMessage);
      this.logger.log(`AI message saved: ${aiMessage.id}`);
    } catch (error) {
      this.logger.error(`AI Streaming Error: ${error.message}`);
    }
  }
}
