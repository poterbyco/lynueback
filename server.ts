import { server } from './App';
import { prisma } from './lib/prisma';

const PORT = Number(process.env.PORT) || 8080;

// ✅ START SERVER FIRST (Cloud Run requirement)
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Listening on 0.0.0.0:${PORT}`);
});

// ❌ DO NOT EXIT on startup errors
server.on('error', (error: any) => {
  console.error('❌ Server error:', error);
});

// ✅ Connect to DB AFTER server is listening
const connectDatabase = async () => {
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully');
  } catch (error: any) {
    console.error('⚠️ Database connection failed (will retry):', error.message);

    //Retry instead of exit
    setTimeout(connectDatabase, 5000);
  }
};

connectDatabase();

// Graceful shutdown (this part is GOOD 👍)
const gracefulShutdown = async () => {
  console.log('🔄 Shutting down gracefully...');
  await prisma.$disconnect();
  server.close(() => {
    console.log('👋 Server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason) => {
  console.error('❌ Unhandled Rejection:', reason);
});