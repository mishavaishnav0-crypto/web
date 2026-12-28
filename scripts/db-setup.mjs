// Creates the tables: npm run db:setup (reads DATABASE_URL from .env.local)
import { readFile } from 'node:fs/promises';
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  console.log('Database is ready.');
} finally {
  await client.end();
}
