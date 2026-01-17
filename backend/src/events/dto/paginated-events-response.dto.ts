import { ApiProperty } from '@nestjs/swagger';
import { EventResponseDto } from './event-response.dto';
export class PaginatedEventsResponseDto {
    @ApiProperty({ example: 1 })
    page: number;
    @ApiProperty({ example: 10 })
    limit: number;
    @ApiProperty({
        type: [EventResponseDto],
    })
    data: EventResponseDto[];
}