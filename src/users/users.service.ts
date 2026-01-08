import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDTO } from './createUserDTO';
import { SignupResponse } from './result';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from 'src/prisma/prisma.service';
import { LoginDTO } from './loginDTO';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}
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

  async login(payload: LoginDTO): Promise<{ accessToken: string }> {
    const user = await this.prisma.user.findFirst({
      where: {
        email: payload.email,
      },
    });

    if (!user) {
      throw new UnauthorizedException();
    }

    const IsPasswordMatched = await this.decryptPassword(
      payload.password,
      user.password,
    );

    if (!IsPasswordMatched) {
      throw new UnauthorizedException('Invalid Password');
    }

    const accessToken = await this.jwtService.signAsync(
      { email: user.email, id: user.id },
      { expiresIn: '1d' },
    );

    return { accessToken };
  }

  async encryptPassword(plainText: string, saltRounds: number) {
    return await bcrypt.hash(plainText, saltRounds);
  }

  async decryptPassword(plainText: string, hash: string) {
    return await bcrypt.compare(plainText, hash);
  }
}
