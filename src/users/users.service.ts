import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateUserDTO } from './createUserDTO';
import { SignupResponse } from './result';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}
  async signup(payload: CreateUserDTO): Promise<SignupResponse> {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        email: payload.email,
      },
    });

    if (existingUser) {
      throw new BadRequestException('User Already Exist', {
        cause: new Error(),
        description: 'Email already exist',
      });
    }
    const hash = await this.encryptPassword(payload.password, 10);
    payload.password = hash;
    return await this.prisma.user.create({
      data: payload,
      select: {
        email: true,
        id: true,
      },
    });
  }
  async encryptPassword(
    plainText: string,
    saltRounds: number,
  ): Promise<string> {
    return await bcrypt.hash(plainText, saltRounds);
  }
}
