import { IsOptional, IsEmail, IsNotEmpty, IsDateString } from 'class-validator';

export class UserProfileDTO {
  id: number;
  @IsOptional()
  firstName: string | null;

  @IsOptional()
  lastName: string | null;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  createdAt: Date;
  @IsDateString()
  birthDate: Date;
}
