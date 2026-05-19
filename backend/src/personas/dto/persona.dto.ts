import { IsNotEmpty, IsString, IsOptional, MaxLength } from 'class-validator';

export class CreatePersonaDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(2000)
  systemPrompt: string;
}
