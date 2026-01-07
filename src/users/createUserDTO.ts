import { IsOptional, IsEmail, IsNotEmpty } from 'class-validator';

export class CreateUserDTO {
  @IsOptional()
  firstName: string;

  @IsOptional()
  lastName: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsNotEmpty()
  password: string;

  // @IsNotEmpty()
  // birthDate: string;
}
