import {
    IsString,
    IsNotEmpty,
    IsDateString,
    IsUUID,
    ArrayNotEmpty,
    ArrayUnique,
    IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class CreateEventDto {
    @ApiProperty({
        example: 'Tech Meetup',
        description: 'Event name',
    })
    @IsString()
    @IsNotEmpty()
    name: string;
    @ApiProperty({
        example: 'Monthly tech event',
        required: false,
    })
    @IsString()
    @IsOptional()
    description?: string;
    @ApiProperty({
        example: '2026-02-01T10:00:00Z',
        description: 'Event start date-time (ISO)',
    })
    @IsDateString()
    start_date_time: string;
    @ApiProperty({
        example: '2026-02-01T12:00:00Z',
        description: 'Event end date-time (ISO)',
    })
    @IsDateString()
    end_date_time: string;
    @ApiProperty({
        example: [
            '550e8400-e29b-41d4-a716-446655440000',
        ],
        description: 'List of category UUIDs',
        type: [String],
    })
    @ArrayNotEmpty()
    @ArrayUnique()
    @IsUUID('4', { each: true })
    categoryIds: string[];
}