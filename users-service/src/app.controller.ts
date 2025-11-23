/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Controller } from '@nestjs/common';
import { AppService } from './app.service';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @MessagePattern('get_user')
  async handleGetUser(@Payload() data: { id: string }): Promise<any> {
    console.log(
      'Request recebida pleo userService - ',
      new Date().toISOString(),
    );
    const response: any = await this.appService.getUser(data.id);
    console.log(
      'Request retornada pelo userService - ',
      new Date().toISOString(),
    );
    return response;
  }
}
