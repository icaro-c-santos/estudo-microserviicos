import { Controller } from '@nestjs/common';
import { AppService } from './app.service';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @MessagePattern('get_user')
  handleGetUser(@Payload() data: { id: string }): any {
    console.log('CHEGOU MENSAGEM!');
    return this.appService.getUser(data.id);
  }
}
