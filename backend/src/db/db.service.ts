import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { Pool } from 'pg';
@Injectable()
export class DbService implements OnModuleInit {
    private pool: Pool;
    constructor() {
        this.pool = new Pool({
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT) || 5432,
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
            database: process.env.DB_NAME || 'events_db',
        });
    }
    async onModuleInit() {
        await this.runMigrations();
    }
    private async runMigrations(retries = 5, delayMs = 3000) {
        const migrationsDir = path.join(process.cwd(), 'migrations');
        const files = fs
            .readdirSync(migrationsDir)
            .filter((f) => f.endsWith('.sql'))
            .sort();
        for (let attempt = 1; attempt <= retries; attempt++) {
            try {
                console.log(`Connecting to database (attempt ${attempt})...`);
                await this.pool.query('SELECT 1');
                await this.pool.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          id SERIAL PRIMARY KEY,
          filename TEXT UNIQUE NOT NULL,
          executed_at TIMESTAMP DEFAULT NOW()
        )
      `);
                for (const file of files) {
                    const alreadyRan = await this.pool.query(
                        `SELECT 1 FROM schema_migrations WHERE filename = $1`,
                        [file],
                    );
                    if (alreadyRan.rowCount > 0) {
                        continue;
                    }
                    console.log(`📄 Running migration: ${file}`);
                    const sql = fs.readFileSync(
                        path.join(migrationsDir, file),
                        'utf-8',
                    );
                    await this.pool.query('BEGIN');
                    try {
                        await this.pool.query(sql);
                        await this.pool.query(
                            `INSERT INTO schema_migrations (filename) VALUES ($1)`,
                            [file],
                        );
                        await this.pool.query('COMMIT');
                    } catch (err) {
                        await this.pool.query('ROLLBACK');
                        throw err;
                    }
                }
                console.log('Database migrations completed');
                return;
            } catch (err) {
                console.error(`DB connection/migration failed (attempt ${attempt})`);
                if (attempt === retries) {
                    throw err;
                }
                await new Promise((res) => setTimeout(res, delayMs));
            }
        }
    }
    getPool() {
        return this.pool;
    }
}