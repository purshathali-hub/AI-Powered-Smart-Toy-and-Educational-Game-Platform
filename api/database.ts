import mysql, { Pool } from 'mysql2/promise';

let pool: Pool | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_PASSWORD && process.env.DB_NAME);
}

export function getDatabasePool(): Pool {
  if (!isDatabaseConfigured()) {
    throw new Error('Database is not configured. Copy .env.example to .env and set DB_* values.');
  }
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3307),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'smart_toy_platform',
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      charset: 'utf8mb4',
      decimalNumbers: true,
    });
  }
  return pool;
}

export async function checkDatabaseConnection() {
  const db = getDatabasePool();
  const [rows] = await db.query('SELECT DATABASE() AS databaseName, VERSION() AS serverVersion');
  return (rows as Array<{ databaseName: string; serverVersion: string }>)[0];
}
