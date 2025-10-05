import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    process.env.R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID ?? 'test-account';
    process.env.R2_ACCESS_KEY_ID =
      process.env.R2_ACCESS_KEY_ID ?? 'test-access-key';
    process.env.R2_SECRET_ACCESS_KEY =
      process.env.R2_SECRET_ACCESS_KEY ?? 'test-secret-key';
    process.env.R2_BUCKET_NAME = process.env.R2_BUCKET_NAME ?? 'test-bucket';

    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getIndex()).toBe('Hello World!');
    });
  });

  afterEach(() => {
    delete process.env.R2_ACCOUNT_ID;
    delete process.env.R2_ACCESS_KEY_ID;
    delete process.env.R2_SECRET_ACCESS_KEY;
    delete process.env.R2_BUCKET_NAME;
  });
});
