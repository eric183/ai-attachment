import { AppService, IncomingImage } from './app.service';
import { BadRequestException } from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

describe('AppService', () => {
  let service: AppService;
  const sendSpy = jest.spyOn(S3Client.prototype, 'send');

  beforeEach(() => {
    process.env.R2_ACCOUNT_ID = 'test-account';
    process.env.R2_ACCESS_KEY_ID = 'test-access';
    process.env.R2_SECRET_ACCESS_KEY = 'test-secret';
    process.env.R2_BUCKET_NAME = 'test-bucket';
    process.env.R2_PUBLIC_BASE_URL = 'https://cdn.example.com';
    process.env.R2_BUCKET_PREFIX = 'uploads';

    sendSpy.mockResolvedValue({} as never);
    service = new AppService();
  });

  afterEach(() => {
    sendSpy.mockReset();

    delete process.env.R2_ACCOUNT_ID;
    delete process.env.R2_ACCESS_KEY_ID;
    delete process.env.R2_SECRET_ACCESS_KEY;
    delete process.env.R2_BUCKET_NAME;
    delete process.env.R2_PUBLIC_BASE_URL;
    delete process.env.R2_BUCKET_PREFIX;
  });

  it('throws when no files provided', async () => {
    await expect(service.saveImages([])).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('uploads images to R2 and returns metadata', async () => {
    const file: IncomingImage = {
      originalname: 'example.png',
      mimetype: 'image/png',
      size: 4,
      buffer: Buffer.from([1, 2, 3, 4]),
    };

    const [saved] = await service.saveImages([file]);

    expect(sendSpy).toHaveBeenCalledTimes(1);
    expect(sendSpy.mock.calls[0][0]).toBeInstanceOf(PutObjectCommand);

    expect(saved.bucket).toBe('test-bucket');
    expect(saved.mimetype).toBe('image/png');
    expect(saved.size).toBe(4);
    expect(saved.key.startsWith('uploads/')).toBe(true);
    expect(saved.url).toBe(`https://cdn.example.com/${saved.key}`);
  });
});
