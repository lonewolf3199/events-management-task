import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateEventDto } from './dto/create-event.dto';
import { CategoriesCacheService } from './category-cache.service';
@Injectable()
export class EventsService {
    constructor(
        private readonly db: DbService,
        private readonly categoriesCache: CategoriesCacheService,
    ) { }
    async checkOverlap(start: string, end: string) {
        const pool = this.db.getPool();
        const { rows } = await pool.query(
            `
      SELECT
        id,
        title,
        start_time,
        end_time
      FROM events
      WHERE NOT (
        end_time <= $1 OR start_time >= $2
      )
      ORDER BY start_time
      LIMIT 1
      `,
            [start, end],
        );
        if (rows.length === 0) {
            return { overlaps: false };
        }
        const event = rows[0];
        return {
            overlaps: true,
            conflicting_event: {
                id: event.id,
                name: event.title,
                start_date_time: event.start_time,
                end_date_time: event.end_time,
            },
        };
    }
    async createEvent(dto: CreateEventDto) {
        const pool = this.db.getPool();
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const overlap = await client.query(
                `
        SELECT 1
        FROM events
        WHERE NOT (
          end_time <= $1 OR start_time >= $2
        )
        LIMIT 1
        `,
                [dto.start_date_time, dto.end_date_time],
            );
            if (overlap.rowCount > 0) {
                throw new BadRequestException(
                    'Event time overlaps with an existing event',
                );
            }
            const categories = await this.categoriesCache.validateAndGet(
                dto.categoryIds,
            );
            const { rows: [event] } = await client.query(
                `
        INSERT INTO events (title, description, start_time, end_time)
        VALUES ($1, $2, $3, $4)
        RETURNING *
        `,
                [
                    dto.name,
                    dto.description,
                    dto.start_date_time,
                    dto.end_date_time,
                ],
            );
            for (const categoryId of dto.categoryIds) {
                await client.query(
                    `
          INSERT INTO event_categories (event_id, category_id)
          VALUES ($1, $2)
          `,
                    [event.id, categoryId],
                );
            }
            await client.query('COMMIT');
            return {
                id: event.id,
                name: event.title,
                description: event.description,
                start_date_time: event.start_time,
                end_date_time: event.end_time,
                categories,
            };
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }
    async getEvents(page = 1, limit = 10, categoryId?: string) {
        const pool = this.db.getPool();
        const offset = (page - 1) * limit;
        const params: any[] = [limit, offset];
        let categoryFilterSql = '';
        if (categoryId) {
            params.push(categoryId);
            categoryFilterSql = `
        WHERE e.id IN (
          SELECT ec.event_id
          FROM event_categories ec
          WHERE ec.category_id = $3
        )
      `;
        }
        const { rows } = await pool.query(
            `
      SELECT
        e.id,
        e.title AS name,
        e.description,
        e.start_time AS start_date_time,
        e.end_time AS end_date_time,
        COALESCE(
          json_agg(
            json_build_object(
              'id', c.id,
              'name', c.name
            )
          ) FILTER (WHERE c.id IS NOT NULL),
          '[]'
        ) AS categories
      FROM events e
      LEFT JOIN event_categories ec ON ec.event_id = e.id
      LEFT JOIN categories c ON c.id = ec.category_id
      ${categoryFilterSql}
      GROUP BY e.id
      ORDER BY e.start_time ASC
      LIMIT $1 OFFSET $2
      `,
            params,
        );
        return {
            page,
            limit,
            data: rows.map((row) => ({
                id: row.id,
                name: row.name,
                description: row.description,
                start_date_time: row.start_date_time,
                end_date_time: row.end_date_time,
                categories: row.categories,
            })),
        };
    }
    async getCategories() {
        return this.categoriesCache.getAll();
    }
    async deleteEvent(id: string) {
        const pool = this.db.getPool();
        const result = await pool.query(
            `
      DELETE FROM events
      WHERE id = $1
      `,
            [id],
        );
        if (result.rowCount === 0) {
            throw new NotFoundException('Event not found');
        }
        return {
            message: 'Event deleted successfully',
        };
    }
    async updateEvent(id: string, dto: CreateEventDto) {
        const pool = this.db.getPool();
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const existing = await client.query(
                `SELECT id FROM events WHERE id = $1`,
                [id],
            );
            if (existing.rowCount === 0) {
                throw new NotFoundException('Event not found');
            }
            const overlap = await client.query(
                `
        SELECT 1
        FROM events
        WHERE id <> $1
          AND NOT (
            end_time <= $2 OR start_time >= $3
          )
        LIMIT 1
        `,
                [id, dto.start_date_time, dto.end_date_time],
            );
            if (overlap.rowCount > 0) {
                throw new BadRequestException(
                    'Event time overlaps with an existing event',
                );
            }
            const categories = await this.categoriesCache.validateAndGet(
                dto.categoryIds,
            );
            const { rows: [event] } = await client.query(
                `
        UPDATE events
        SET
          title = $2,
          description = $3,
          start_time = $4,
          end_time = $5,
          updated_at = NOW()
        WHERE id = $1
        RETURNING *
        `,
                [
                    id,
                    dto.name,
                    dto.description,
                    dto.start_date_time,
                    dto.end_date_time,
                ],
            );
            await client.query(
                `DELETE FROM event_categories WHERE event_id = $1`,
                [id],
            );
            for (const categoryId of dto.categoryIds) {
                await client.query(
                    `
          INSERT INTO event_categories (event_id, category_id)
          VALUES ($1, $2)
          `,
                    [id, categoryId],
                );
            }
            await client.query('COMMIT');
            return {
                id: event.id,
                name: event.title,
                description: event.description,
                start_date_time: event.start_time,
                end_date_time: event.end_time,
                categories,
            };
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }
}