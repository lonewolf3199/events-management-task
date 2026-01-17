import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBody, ApiNotFoundResponse, ApiOkResponse, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CreateEventDto } from './dto/create-event.dto';
import { EventsService } from './events.service';
import { PaginatedEventsResponseDto } from './dto/paginated-events-response.dto';
import { EventResponseDto } from './dto/event-response.dto';
import { CategoryResponseDto } from './dto/category-response.dto';
import { CheckOverlapDto } from './dto/check-overlap.dto';
@ApiTags('Events')
@Controller()
export class EventsController {
    constructor(private readonly eventsService: EventsService) { }
    @Post('/check-overlap')
    @ApiOkResponse({
        schema: {
            example: {
                overlaps: true,
                conflicting_event: {
                    id: 'uuid',
                    name: 'Tech Meetup',
                    start_date_time: '2026-02-01T10:00:00Z',
                    end_date_time: '2026-02-03T12:00:00Z',
                },
            },
        },
    })
    checkOverlap(@Body() dto: CheckOverlapDto) {
        return this.eventsService.checkOverlap(
            dto.start_date_time,
            dto.end_date_time,
        );
    }
    @Get('/categories')
    @ApiOkResponse({ type: [CategoryResponseDto] })
    getCategories() {
        return this.eventsService.getCategories();
    }
    @Post('/create-event')
    @ApiOkResponse({ type: EventResponseDto })
    createEvent(@Body() dto: CreateEventDto) {
        return this.eventsService.createEvent(dto);
    }
    @Get('/events')
    @ApiOkResponse({ type: PaginatedEventsResponseDto })
    @ApiQuery({ name: 'page', required: false, example: 1 })
    @ApiQuery({ name: 'limit', required: false, example: 10 })
    @ApiQuery({
        name: 'categoryId',
        required: false
    })
    getEvents(
        @Query('page') page = '1',
        @Query('limit') limit = '10',
        @Query('categoryId') categoryId?: string,
    ) {
        return this.eventsService.getEvents(
            Number(page),
            Number(limit),
            categoryId
        );
    }
    @Patch('/update-event/:id')
    @ApiParam({
        name: 'id',
        description: 'Event ID (UUID)',
        type: String,
    })
    @ApiBody({ type: CreateEventDto })
    @ApiOkResponse({ type: EventResponseDto })
    @ApiBadRequestResponse({ description: 'Invalid data or overlapping event' })
    @ApiNotFoundResponse({ description: 'Event not found' })
    updateEvent(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: CreateEventDto,
    ) {
        return this.eventsService.updateEvent(id, dto);
    }
    @Delete('/delete-event/:id')
    @ApiOkResponse({
        schema: {
            example: {
                message: 'Event deleted successfully',
            },
        },
    })
    deleteEvent(@Param('id', ParseUUIDPipe) id: string) {
        return this.eventsService.deleteEvent(id);
    }
}