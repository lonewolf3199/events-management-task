import { BadRequestException, Injectable, OnModuleInit } from "@nestjs/common";
import { DbService } from "src/db/db.service";
@Injectable()
export class CategoriesCacheService implements OnModuleInit {
    private categories = new Map<string, { id: string; name: string }>();
    constructor(private readonly db: DbService) { }
    async onModuleInit() {
        await this.loadCategories();
    }
    private async loadCategories() {
        const { rows } = await this.db.getPool().query(
            `SELECT id, name FROM categories`,
        );
        this.categories.clear();
        rows.forEach((row) => this.categories.set(row.id, row));
        console.log(`📦 Loaded ${rows.length} categories into cache`);
    }
    async validateAndGet(ids: string[]) {
        const missing = ids.filter((id) => !this.categories.has(id));
        if (missing.length > 0) {
            await this.loadCategories();
        }
        return ids.map((id) => {
            const category = this.categories.get(id);
            if (!category) {
                throw new BadRequestException('Invalid category ID');
            }
            return category;
        });
    }
    getAll() {
        return Array.from(this.categories.values());
    }
}