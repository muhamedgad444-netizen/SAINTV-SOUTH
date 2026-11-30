import { handleSchedule } from '@vercel/schedules';
import { getHealthStatus } from '../backend/src/store.js';

export const POST = handleSchedule(async (metadata) => {
  const health = await getHealthStatus();
  console.log(`[keepalive] ${metadata.executionId} storage=${health.storage} products=${health.productCount}`);
});
