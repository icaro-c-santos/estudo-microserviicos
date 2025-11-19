import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getUser(_id: string): any {
    return {
      id: _id,
      name: 'Icaro Santos',
      email: 'user_email@test.com',
    };
  }
}
