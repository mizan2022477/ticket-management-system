
import { NestFactory } from '@nestjs/core';
import { SeedModule } from './seed/seed.module.js';
import { SeedService } from './seed/seed.service.js';



async function bootstrap() {

  const app = await NestFactory.createApplicationContext(
    SeedModule,
  );

  try {

    const seedService = app.get(SeedService);

    await seedService.seedAdmin();

  } finally {

    await app.close();

  }
}

bootstrap().catch((error) => {

  console.error('Database seeding failed:', error);

  process.exitCode = 1;

});
