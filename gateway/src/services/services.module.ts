import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'USERS_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.USERS_SERVICE_HOST || '127.0.0.1',
          port: parseInt(process.env.USERS_SERVICE_PORT || '3005', 10),
        },
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class ServicesModule {}
