import {
  Controller,
  Get,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { AppService, IncomingImage, UploadedImage } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getIndex() {
    return 'Hello World!';
  }

  @Post('images')
  @UseInterceptors(
    AnyFilesInterceptor({
      storage: memoryStorage(),
      limits: {
        fileSize: 25 * 1024 * 1024,
        files: 10,
      },
    }),
  )
  async uploadImages(
    @UploadedFiles() files: IncomingImage[],
  ): Promise<{ count: number; saved: UploadedImage[] }> {
    console.log(
      'Received files:',
      files?.map((f) => f.originalname),
    );
    const saved = await this.appService.saveImages(files ?? []);

    return {
      count: saved.length,
      saved,
    };
  }
}
