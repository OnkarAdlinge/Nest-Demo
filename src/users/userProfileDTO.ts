import { IsOptional, IsEmail, IsNotEmpty } from 'class-validator';

export class UserProfileDTO {
  @IsOptional()
  firstName: string;

  @IsOptional()
  lastName: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  // @IsNotEmpty()
  // birthDate: string;
}
