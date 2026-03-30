import mysql from 'mysql2/promise';
import { RowDataPacket } from 'mysql2';
import { config } from './config';

let pool: mysql.Pool;

export function getPool(): mysql.Pool {
    if (!pool) {
        pool = mysql.createPool({
            host: config.mysql.host,
            port: config.mysql.port,
            user: config.mysql.user,
            password: config.mysql.password,
            database: config.mysql.database,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
        });
    }
    return pool;
}

export async function initDatabase(): Promise<void> {
    const db = getPool();

    await db.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      slug VARCHAR(255) NOT NULL UNIQUE,
      category VARCHAR(100) NOT NULL,
      price DECIMAL(10, 2) NOT NULL,
      description TEXT NOT NULL,
      details TEXT,
      sizes JSON NOT NULL,
      image VARCHAR(500) NOT NULL,
      configurator_options JSON NULL,
      featured BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

    const [columnRows] = await db.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS count
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = ?
           AND TABLE_NAME = 'products'
           AND COLUMN_NAME = 'configurator_options'`,
        [config.mysql.database]
    );

    if (Number(columnRows[0]?.count || 0) === 0) {
        await db.execute('ALTER TABLE products ADD COLUMN configurator_options JSON NULL AFTER image');
    }

    console.log(`[${config.instanceId}] Database tables initialised`);
}
