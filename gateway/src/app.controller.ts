import { Controller, Get, Param, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

type TUser = {
  id: string;
  name: string;
  email: string;
};
@Controller()
export class AppController {
  constructor(
    @Inject('USERS_SERVICE') private readonly usersServiceClient: ClientProxy,
  ) {}

  @Get('users/:id')
  async getUser(@Param('id') id: string) {
    console.log('Request recebida pleo gatway - ', new Date().toISOString());
    const result: TUser = await firstValueFrom(
      this.usersServiceClient.send('get_user', { id }),
    );
    console.log('Request retornada pleo gatway - ', new Date().toISOString());
    return result;
  }
}
