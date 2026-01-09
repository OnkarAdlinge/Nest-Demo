import {
  IsOptional,
  IsEmail,
  IsNotEmpty,
  IsDateString,
  IsNumber,
} from 'class-validator';

export class UpdateUserProfileDTO {
  @IsNumber()
  @IsNotEmpty()
  id: number;

  @IsOptional()
  firstName: string | null;

  @IsOptional()
  lastName: string | null;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsDateString()
  birthDate: Date;
}
