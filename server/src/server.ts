import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { prisma } from './utils/prisma';

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 NEXORA Server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
});

// Graceful Shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(async () => {
    await prisma.$disconnect();
    console.log('HTTP server closed & Prisma disconnected');
  });
});
