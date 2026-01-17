import { useEffect, useState } from 'react';
import { Select, Spin, Typography, Layout, Space, Button, message } from 'antd';
import { PlusOutlined, FilterOutlined } from '@ant-design/icons';
import EventList from '../components/EventList';
import EventFormModal from '../components/EventFormModal';
import { getEvents, getCategories, createEvent, updateEvent } from '../api/events.api';
import type { Event, Category } from '../types/event.types';
const { Title, Text } = Typography;
const { Content } = Layout;
const EventsPage = () => {
    const [events, setEvents] = useState<Event[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingEvent, setEditingEvent] = useState<Event | null>(null);
    const [messageApi, contextHolder] = message.useMessage();
    const loadData = async (categoryId?: string) => {
        setLoading(true);
        try {
            const response = await getEvents({ categoryId });
            setEvents(response.data.data);
        } catch (error) {
            console.error(error);
            messageApi.error("Failed to load events");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        getCategories().then((res) => setCategories(res.data));
        loadData();
    }, []);
    const handleCreateClick = () => {
        setEditingEvent(null);
        setIsModalVisible(true);
    };
    const handleEditClick = (event: Event) => {
        setEditingEvent(event);
        setIsModalVisible(true);
    };
    const handleModalSubmit = async (values: any) => {
        try {
            if (editingEvent) {
                await updateEvent(editingEvent.id, values);
                messageApi.success("Event updated successfully");
            } else {
                await createEvent(values);
                messageApi.success("Event created successfully");
            }
            setIsModalVisible(false);
            setEditingEvent(null);
            loadData(selectedCategory);
        } catch (error: any) {
            console.error(error);
            const errorMsg = error.response?.data?.message || "Failed to save event";
            messageApi.error(errorMsg);
        }
    };
    return (
        <Layout style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #8BC6EC 0%, #9599E2 100%)',
            padding: '40px 20px'
        }}>
            {contextHolder}
            <Content style={{ maxWidth: '1400px', margin: '0 auto', width: '100%' }}>
                <div style={{
                    background: 'rgba(255, 255, 255, 0.85)',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '24px',
                    padding: '32px 48px',
                    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
                    border: '1px solid rgba(255, 255, 255, 0.18)'
                }}>
                    <div className="mb-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                        <div className="w-full lg:w-auto text-center lg:text-left">
                            <Title level={2} style={{
                                margin: 0,
                                color: '#1e293b',
                                fontWeight: '800',
                                fontSize: 'clamp(1.5rem, 5vw, 2.25rem)',
                                lineHeight: 1.2
                            }}>
                                Events Dashboard
                            </Title>
                            <Text className="text-slate-500 text-sm md:text-base block mt-1">
                                Manage and track all your upcoming events
                            </Text>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-8 w-full lg:w-auto">
                            <Select
                                allowClear
                                placeholder={
                                    <Space>
                                        <FilterOutlined style={{ color: '#1890ff' }} />
                                        <span>Filter by Category</span>
                                    </Space>
                                }
                                className="w-full sm:w-[240px]"
                                size="large"
                                onChange={(value) => {
                                    setSelectedCategory(value);
                                    loadData(value);
                                }}
                                options={categories.map((c) => ({
                                    label: c.name,
                                    value: c.id,
                                }))}
                            />
                            <Button
                                type="primary"
                                size="large"
                                icon={<PlusOutlined />}
                                onClick={handleCreateClick}
                                className="w-full sm:w-auto shadow-md hover:shadow-lg transition-all"
                                style={{
                                    background: 'linear-gradient(135deg, #00b09b, #96c93d)',
                                    border: 'none',
                                    fontWeight: 600
                                }}
                            >
                                Create Event
                            </Button>
                        </div>
                    </div>
                    <div
                        style={{
                            minHeight: 280,
                        }}
                    >
                        {loading ? (
                            <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
                                <Spin size="large" tip="Loading events..." />
                            </div>
                        ) : (
                            <EventList
                                events={events}
                                onDelete={() => loadData(selectedCategory)}
                                onEdit={handleEditClick}
                            />
                        )}
                    </div>
                </div>
            </Content>
            <EventFormModal
                open={isModalVisible}
                onCancel={() => {
                    setIsModalVisible(false);
                    setEditingEvent(null);
                }}
                onSubmit={handleModalSubmit}
                initialValues={editingEvent}
                categories={categories}
            />
        </Layout>
    );
};
export default EventsPage;