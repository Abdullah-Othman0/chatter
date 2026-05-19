import { Module } from '@nestjs/common';
import { PersonasController } from './personas.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PersonasController],
})
export class PersonasModule {}
