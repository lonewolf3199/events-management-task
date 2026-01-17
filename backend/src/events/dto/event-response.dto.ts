import { ApiProperty } from '@nestjs/swagger';
import { CategoryResponseDto } from './category-response.dto';
export class EventResponseDto {
    @ApiProperty({
        example: 'event-uuid',
    })
    id: string;
    @ApiProperty({
        example: 'Tech Meetup',
    })
    name: string;
    @ApiProperty({
        example: 'Monthly tech event',
        required: false,
    })
    description?: string;
    @ApiProperty({
        example: '2026-02-01T10:00:00Z',
    })
    start_date_time: string;
    @ApiProperty({
        example: '2026-02-01T12:00:00Z',
    })
    end_date_time: string;
    @ApiProperty({
        type: [CategoryResponseDto],
    })
    categories: CategoryResponseDto[];
}