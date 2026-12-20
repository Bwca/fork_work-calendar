import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Put,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { resolveLanguage } from '../../i18n/language';
import { CustomMapper } from '../../shared/services/custom-mapper.service';
import { TokenService } from '../../work-calendar/services/token.service';
import { UserDto } from '../dto/user.dto';
import { UsersService } from '../services/users.service';

@ApiBearerAuth()
@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(
    private userService: UsersService,
    private mapper: CustomMapper,
    private tokenService: TokenService
  ) {}

  @Get()
  async getUsers(): Promise<UserDto[]> {
    const users = await this.userService.getUsers();
    return this.mapper.mapArray(UserDto, users);
  }

  /** Saves the logged-in user's language, one of the deployment's LANGUAGES. */
  @Put('/current/language')
  async setCurrentUserLanguage(@Req() req: Request, @Body() body: { language: string }): Promise<UserDto> {
    const language = resolveLanguage(body?.language);
    if (!language) {
      throw new BadRequestException('language must be one of LANGUAGES');
    }
    const user = await this.tokenService.verifyByRequesAndGetUser(req);
    user.language = language;
    await user.save();
    return this.mapper.map(UserDto, user);
  }

  @Get('/locations')
  async getUsersLocation(): Promise<string[]> {
    const users = await this.userService.getUsersLocation();
    return users;
  }

  @Get(':id')
  async getUserById(@Param('id') id): Promise<UserDto> {
    const user = await this.userService.getUserById(id);
    if (!user) {
      throw new NotFoundException('User does not exist!');
    }

    return this.mapper.map(UserDto, user);
  }

  @Get('/login/:login')
  async getUserByLogin(@Param('login') login): Promise<UserDto> {
    const user = await this.userService.getUserByLogin(login);
    if (!user) {
      throw new NotFoundException('User does not exist!');
    }

    return this.mapper.map(UserDto, user);
  }

  @Post('/login/:login')
  async editUserByLogin(@Param('login') login, @Body() data: UserDto): Promise<UserDto> {
    const editedUser = await this.userService.updateUserByLogin(login, data);

    if (!editedUser) {
      throw new NotFoundException('User does not exist!');
    }

    return this.mapper.map(UserDto, editedUser);
  }

  @Post('/patronymic/:login')
  async editUserPatronymic(@Param('login') login, @Body() data): Promise<UserDto> {
    const editedUser = await this.userService.getUserByLogin(login);

    if (!editedUser) {
      throw new NotFoundException('User does not exist!');
    }

    editedUser.patronymic = data.patronymic;
    await editedUser.save();

    return this.mapper.map(UserDto, editedUser);
  }

  @Delete('/delete/:id')
  async deleteUser(@Param('id') id: string): Promise<void> {
    return await this.userService.deleteUser(id);
  }
}
