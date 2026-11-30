import 'dotenv/config';
import { getDb, seedDatabase } from './db.js';

const db = getDb();
seedDatabase(db);
console.log('SAINTV&SOUTH Cairo SQLite database seeded successfully.');
