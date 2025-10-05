import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { promises as fs } from 'fs';
import { join } from 'path';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication;
  const createdFiles: string[] = [];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(async () => {
    await Promise.all(
      createdFiles.map((filePath) =>
        fs.rm(filePath, {
          force: true,
        }),
      ),
    );
    createdFiles.length = 0;
  });

  it('GET / responds with default message', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('POST /images stores uploaded images on disk', async () => {
    const payload = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8fw8AAn0B9pAmn3sAAAAASUVORK5CYII=',
      'base64',
    );

    const response = await request(app.getHttpServer())
      .post('/images')
      .attach('image', payload, {
        filename: 'test.png',
        contentType: 'image/png',
      })
      .expect(201);

    expect(response.body.count).toBe(1);
    expect(Array.isArray(response.body.saved)).toBe(true);

    const saved = response.body.saved[0];
    expect(saved.filename).toBeDefined();
    expect(saved.absolutePath).toBeDefined();
    expect(saved.relativePath).toBe(join('Images', saved.filename));
    expect(saved.mimetype).toBe('image/png');

    createdFiles.push(saved.absolutePath);

    await expect(fileExists(saved.absolutePath)).resolves.toBe(true);
  });
});

const fileExists = async (filePath: string) => {
  try {
    await fs.access(filePath);
    return true;
  } catch (error) {
    return false;
  }
};
