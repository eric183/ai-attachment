import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    // ConfigModule.forRoot({
    //   isGlobal: true,
    // }),
    // UsersModule,
    // HashModule,
    // AuthModule,
    // DemandsModule,
    // ChatModule,
    // MailModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
