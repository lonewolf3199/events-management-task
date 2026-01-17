import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601 } from 'class-validator';
export class CheckOverlapDto {
    @ApiProperty({ example: '2026-02-01T10:00:00Z' })
    @IsISO8601()
    start_date_time: string;
    @ApiProperty({ example: '2026-02-03T12:00:00Z' })
    @IsISO8601()
    end_date_time: string;
}