import { Card, Tag, Button, Empty, Row, Col, Popconfirm, Typography, Space, Flex } from 'antd';
import { DeleteOutlined, CalendarOutlined, ClockCircleOutlined, EditOutlined } from '@ant-design/icons';
import type { Event } from '../types/event.types';
import { deleteEvent } from '../api/events.api';
const { Text, Title, Paragraph } = Typography;
interface Props {
    events: Event[];
    onDelete: () => void;
    onEdit: (event: Event) => void;
}
const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};
const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
    });
};
const EventList = ({ events, onDelete, onEdit }: Props) => {
    const handleDelete = async (id: string) => {
        await deleteEvent(id);
        onDelete();
    };
    if (!events.length) {
        return (
            <div style={{ textAlign: 'center', padding: '50px 0' }}>
                <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={
                        <Text type="secondary" style={{ fontSize: '16px' }}>
                            No events found
                        </Text>
                    }
                />
            </div>
        );
    }
    return (
        <Row gutter={[24, 24]}>
            {events.map((event, index) => {
                const gradients = [
                    'linear-gradient(to right, #ff9966, #ff5e62)',
                    'linear-gradient(to right, #00d2ff, #3a7bd5)',
                    'linear-gradient(to right, #11998e, #38ef7d)',
                    'linear-gradient(to right, #834d9b, #d04ed6)',
                    'linear-gradient(to right, #fc4a1a, #f7b733)'
                ];
                const cardGradient = gradients[index % gradients.length];
                return (
                    <Col xs={24} sm={12} lg={8} xl={6} key={event.id}>
                        <Card
                            hoverable
                            style={{
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                borderRadius: '16px',
                                overflow: 'hidden',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                border: 'none',
                                position: 'relative'
                            }}
                            styles={{
                                body: {
                                    flex: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    padding: '24px',
                                    paddingTop: '24px'
                                }
                            }}
                            actions={[
                                <Button
                                    type="text"
                                    icon={<EditOutlined style={{ color: '#1890ff' }} />}
                                    onClick={() => onEdit(event)}
                                    key="edit"
                                >
                                    Edit
                                </Button>,
                                <Popconfirm
                                    title="Delete this event?"
                                    description="Are you sure to delete this event?"
                                    onConfirm={() => handleDelete(event.id)}
                                    okText="Yes"
                                    cancelText="No"
                                    key="delete"
                                >
                                    <Button type="text" danger icon={<DeleteOutlined />} style={{ borderRadius: '8px' }}>
                                        Delete
                                    </Button>
                                </Popconfirm>,
                            ]}
                        >
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                height: '6px',
                                background: cardGradient
                            }} />
                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                    <Title level={4} style={{ margin: 0, fontSize: '18px', fontWeight: 700, lineHeight: 1.3, color: '#2d3436' }}>
                                        {event.name}
                                    </Title>
                                </div>
                                <Space wrap size={[0, 8]} style={{ marginBottom: '16px' }}>
                                    {event.categories.map((cat) => (
                                        <Tag
                                            key={cat.id}
                                            style={{
                                                borderRadius: '20px',
                                                marginInlineEnd: '8px',
                                                border: 'none',
                                                padding: '2px 10px',
                                                background: `rgba(0,0,0,0.05)`,
                                                color: '#555',
                                                fontWeight: 500
                                            }}
                                        >
                                            {cat.name}
                                        </Tag>
                                    ))}
                                </Space>
                                <Paragraph
                                    ellipsis={{ rows: 2, expandable: false, symbol: '...' }}
                                    type="secondary"
                                    style={{ marginBottom: '16px', minHeight: '44px', fontSize: '14px' }}
                                >
                                    {event.description || 'No description provided.'}
                                </Paragraph>
                            </div>
                            <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid #f7f7f7' }}>
                                <Flex vertical gap={10} style={{ width: '100%' }}>
                                    <Space className="text-gray-600">
                                        <CalendarOutlined style={{ color: '#3a7bd5', fontSize: '16px' }} />
                                        <Text strong style={{ color: '#636e72' }}>{formatDate(event.start_date_time)}</Text>
                                    </Space>
                                    <Space className="text-gray-600">
                                        <ClockCircleOutlined style={{ color: '#11998e', fontSize: '16px' }} />
                                        <Text style={{ color: '#636e72' }}>
                                            {formatTime(event.start_date_time)} - {formatTime(event.end_date_time)}
                                        </Text>
                                    </Space>
                                </Flex>
                            </div>
                        </Card>
                    </Col>
                );
            })}
        </Row>
    );
};
export default EventList;