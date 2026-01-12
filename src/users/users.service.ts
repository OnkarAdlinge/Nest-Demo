import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDTO } from './usersDTO/createUserDTO';
import { SignupResponse } from './usersDTO/SignupResponse';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from 'src/prisma/prisma.service';
import { LoginDTO } from './usersDTO/loginDTO';
import { JwtService } from '@nestjs/jwt';
import { UserProfileDTO } from './usersDTO/userProfileDTO';
import { LoginResponseDTO } from './usersDTO/loginResponseDTO';
import { UpdateUserProfileDTO } from './usersDTO/updateUserProfileDTO';
import { Prisma } from 'src/generated/prisma/client';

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

  async login(payload: LoginDTO): Promise<LoginResponseDTO> {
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
      { email: user.email, id: user.id, firstName: user.firstName },
      { expiresIn: '1d' },
    );

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      authToken: accessToken,
    };
  }

  async getUserProfileDataById(id: number): Promise<UserProfileDTO> {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        id: id,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        createdAt: true,
        birthDate: true,
      },
    });

    if (!existingUser) {
      throw new BadRequestException('Invalid Id', {
        cause: new Error(),
        description: 'User not exist',
      });
    }

    return {
      id: existingUser.id,
      email: existingUser.email,
      firstName: existingUser.firstName,
      lastName: existingUser.lastName,
      createdAt: existingUser.createdAt,
      birthDate: existingUser.birthDate,
    };
  }

  async updateUser(payload: UpdateUserProfileDTO): Promise<{ result: string }> {
    try {
      await this.prisma.user.update({
        where: { id: payload.id },
        data: {
          ...(payload.email !== undefined && { email: payload.email }),
          ...(payload.firstName !== undefined && {
            firstName: payload.firstName,
          }),
          ...(payload.lastName !== undefined && { lastName: payload.lastName }),
          ...(payload.birthDate !== undefined && {
            birthDate: new Date(payload.birthDate),
          }),
        },
      });

      return { result: 'User data updated successfully' };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new BadRequestException('User not exist');
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new BadRequestException('Email already exists');
      }

      throw error;
    }
  }

  async encryptPassword(plainText: string, saltRounds: number) {
    return await bcrypt.hash(plainText, saltRounds);
  }

  async decryptPassword(plainText: string, hash: string) {
    return await bcrypt.compare(plainText, hash);
  }
}
