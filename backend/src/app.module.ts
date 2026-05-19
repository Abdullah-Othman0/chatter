import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { AuthController } from './auth/auth.controller';
import { PrismaModule } from './prisma/prisma.module';
import { UsersController } from './users/users.controller';
import { ConversationsController } from './conversations/conversations.controller';
import { MessagesController } from './messages/messages.controller';
import { ChatModule } from './chat/chat.module';
import { AiModule } from './ai/ai.module';
import { PersonasModule } from './personas/personas.module';

@Module({
  imports: [AuthModule, PrismaModule, ChatModule, AiModule, PersonasModule],
  controllers: [
    AuthController, 
    UsersController, 
    ConversationsController, 
    MessagesController
  ],
  providers: [],
})
export class AppModule {}
