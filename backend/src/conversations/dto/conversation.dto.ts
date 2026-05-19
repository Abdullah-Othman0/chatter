import { IsEnum, IsNotEmpty, IsOptional, IsString, IsArray } from 'class-validator';

export enum ConvType {
  DIRECT = 'DIRECT',
  GROUP = 'GROUP',
  AI_DIRECT = 'AI_DIRECT',
}

export class CreateConversationDto {
  @IsEnum(ConvType)
  type: ConvType;

  @IsOptional()
  @IsString()
  name?: string;

  @IsNotEmpty()
  @IsArray()
  participantIds: string[]; // IDs of Users or Personas
}
