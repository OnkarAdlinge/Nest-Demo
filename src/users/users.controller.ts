import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { CreateUserDTO } from './createUserDTO';
import { UsersService } from './users.service';
import { LoginDTO } from './loginDTO';
import { AuthGuard } from './auth/auth.guard';
import { UserProfileDTO } from './userProfileDTO';

interface AuthenticatedRequest extends Request {
  user: UserProfileDTO;
}
@Controller('users')
export class UsersController {
  constructor(private userService: UsersService) {}
  @Post('/signup')
  async create(
    @Body()
    createUserDTO: CreateUserDTO,
  ) {
    return await this.userService.signup(createUserDTO);
  }

  @Post('/login')
  async login(
    @Body()
    loginDTO: LoginDTO,
  ) {
    return await this.userService.login(loginDTO);
  }

  @UseGuards(AuthGuard)
  @Get('/profile')
  getProfile(@Request() req: AuthenticatedRequest) {
    return req.user;
  }
}
