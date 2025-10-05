import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { extname } from 'path';
import { randomUUID } from 'crypto';

@Injectable()
export class AppService {
  private readonly s3: S3Client;
  private readonly bucketName: string;
  private readonly publicBaseUrl?: string;
  private readonly objectPrefix?: string;

  constructor() {
    const accountId = process.env.R2_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    const bucketName = process.env.R2_BUCKET_NAME;

    if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) {
      throw new Error(
        'Missing Cloudflare R2 configuration. Please set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET_NAME.',
      );
    }

    const endpoint =
      process.env.R2_ENDPOINT ??
      `https://${accountId}.r2.cloudflarestorage.com`;

    console.log('R2 config:', {
      accountId,
      accessKeyId,
      bucketName,
      endpoint,
    });
    this.s3 = new S3Client({
      region: process.env.R2_REGION ?? 'auto',
      endpoint,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });

    this.bucketName = bucketName;
    this.publicBaseUrl = process.env.R2_PUBLIC_BASE_URL?.replace(/\/$/, '');
    this.objectPrefix = process.env.R2_BUCKET_PREFIX?.replace(
      /^(\/)+|(\/)$/g,
      '',
    );
  }

  async saveImages(files: IncomingImage[]): Promise<UploadedImage[]> {
    if (!files?.length) {
      throw new BadRequestException('No image files received');
    }

    const savedFiles: UploadedImage[] = [];

    for (const file of files) {
      if (!file?.buffer?.length) {
        throw new BadRequestException('Empty image payload received');
      }

      if (!file.mimetype?.startsWith('image/')) {
        throw new BadRequestException(
          `Unsupported file type: ${file.mimetype || 'unknown'}`,
        );
      }

      const extension = this.resolveExtension(file);
      const keyBase = `${Date.now()}-${randomUUID()}${extension}`;
      const key = this.objectPrefix
        ? `${this.objectPrefix}/${keyBase}`
        : keyBase;

      const sourceBuffer = file.buffer;
      const payload = Buffer.isBuffer(sourceBuffer)
        ? sourceBuffer
        : Buffer.from(sourceBuffer);

      try {
        await this.s3.send(
          new PutObjectCommand({
            Bucket: this.bucketName,
            Key: key,
            Body: payload,
            ContentType: file.mimetype,
          }),
        );
      } catch (error) {
        throw new InternalServerErrorException({
          message: 'Failed to upload image to Cloudflare R2',
          cause: error instanceof Error ? error : undefined,
        });
      }

      savedFiles.push({
        key,
        bucket: this.bucketName,
        mimetype: file.mimetype,
        size: file.size,
        url: this.buildPublicUrl(key),
      });
    }

    return savedFiles;
  }

  private resolveExtension(file: IncomingImage) {
    const originalExt = extname(file.originalname || '').toLowerCase();
    if (originalExt) {
      return originalExt;
    }

    switch (file.mimetype) {
      case 'image/jpeg':
        return '.jpg';
      case 'image/png':
        return '.png';
      case 'image/webp':
        return '.webp';
      case 'image/bmp':
        return '.bmp';
      case 'image/gif':
        return '.gif';
      default:
        return '';
    }
  }

  private buildPublicUrl(key: string) {
    if (!this.publicBaseUrl) {
      return undefined;
    }

    return `${this.publicBaseUrl}/${key}`;
  }
}

export type IncomingImage = {
  originalname?: string;
  mimetype?: string;
  size: number;
  buffer: Uint8Array | Buffer;
};

export type UploadedImage = {
  key: string;
  bucket: string;
  mimetype?: string;
  size: number;
  url?: string;
};
