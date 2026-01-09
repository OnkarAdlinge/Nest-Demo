import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { CreateUserDTO } from './usersDTO/createUserDTO';
import { UsersService } from './users.service';
import { LoginDTO } from './usersDTO/loginDTO';
import { AuthGuard } from './auth/auth.guard';
import { UserProfileDTO } from './usersDTO/userProfileDTO';

@Controller('/users')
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
  @Get('/:id')
  async getUserProfileDataById(@Param('id', ParseIntPipe) id: number) {
    return await this.userService.getUserProfileDataById(id);
  }

  @Post('/update')
  async updateUser(
    @Query('id', ParseIntPipe) id: number,
    @Body()
    userProfileDTO: UserProfileDTO,
  ) {
    return await this.userService.updateUser({ ...userProfileDTO, id });
  }
}
