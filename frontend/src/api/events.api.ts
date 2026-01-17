import { http } from './http';
export const getEvents = (params?: {
    page?: number;
    limit?: number;
    categoryId?: string;
}) => http.get('/events', { params });
export const createEvent = (data: any) =>
    http.post('/create-event', data);
export const updateEvent = (id: string, data: any) =>
    http.patch(`/update-event/${id}`, data);
export const deleteEvent = (id: string) =>
    http.delete(`/delete-event/${id}`);
export const getCategories = () =>
    http.get('/categories');
export const checkOverlap = (data: {
    start_date_time: string;
    end_date_time: string;
}) => http.post('/check-overlap', data);