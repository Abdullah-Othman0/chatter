import { Controller, Post, Get, Body, UseGuards, Req, Patch, Param, Delete, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreatePersonaDto } from './dto/persona.dto';

@Controller('personas')
@UseGuards(JwtAuthGuard)
export class PersonasController {
  constructor(private prisma: PrismaService) {}

  @Post()
  async create(@Body() dto: CreatePersonaDto, @Req() req: any) {
    const userId = req.user.userId;
    return this.prisma.persona.create({
      data: {
        name: dto.name,
        description: dto.description,
        avatarUrl: dto.avatarUrl,
        systemPrompt: dto.systemPrompt,
        userId,
      },
    });
  }

  @Get()
  async findAll() {
    return this.prisma.persona.findMany({
      include: { user: { select: { username: true } } },
    });
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: Partial<CreatePersonaDto>, @Req() req: any) {
    const userId = req.user.userId;
    const persona = await this.prisma.persona.findUnique({ where: { id } });
    if (!persona || persona.userId !== userId) throw new ForbiddenException();

    return this.prisma.persona.update({
      where: { id },
      data: dto
    });
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    const userId = req.user.userId;
    const persona = await this.prisma.persona.findUnique({ where: { id } });
    if (!persona || persona.userId !== userId) throw new ForbiddenException();

    return this.prisma.persona.delete({ where: { id } });
  }
}
