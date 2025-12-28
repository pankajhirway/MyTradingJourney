#!/usr/bin/env node

const { execSync } = require('child_process');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function waitForDatabase() {
  console.log('Waiting for database to be ready...');
  let retries = 30;
  
  while (retries > 0) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      console.log('Database is ready!');
      return;
    } catch (error) {
      retries--;
      if (retries === 0) {
        console.error('Database connection failed after 30 retries');
        process.exit(1);
      }
      console.log(`Database is unavailable - sleeping (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}

async function runMigrations() {
  try {
    console.log('Running Prisma migrations...');
    execSync('npx prisma migrate deploy --schema=./prisma/schema.prisma', {
      stdio: 'inherit',
      env: process.env
    });
    console.log('Migrations completed successfully!');
  } catch (error) {
    console.log('Migrations failed, trying db push...');
    try {
      execSync('npx prisma db push --schema=./prisma/schema.prisma --accept-data-loss', {
        stdio: 'inherit',
        env: process.env
      });
      console.log('Database schema pushed successfully!');
    } catch (pushError) {
      console.error('Failed to push database schema:', pushError);
      process.exit(1);
    }
  }
}

async function start() {
  await waitForDatabase();
  await runMigrations();
  await prisma.$disconnect();
  
  console.log('Starting server...');
  // Start the server - the compiled server.js will handle listening
  require('./server.js');
}

start().catch((error) => {
  console.error('Startup error:', error);
  process.exit(1);
});

