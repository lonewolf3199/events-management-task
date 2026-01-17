import { useEffect, useState, cloneElement, type ReactElement } from 'react';
import { Modal, Form, Input, DatePicker, Select, Alert, Row, Col, Typography, Button, Divider } from 'antd';
import {
    CalendarOutlined,
    TagOutlined,
    FontSizeOutlined,
    CloseOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import type { Category } from '../types/event.types';
import { checkOverlap } from '../api/events.api';
interface EventFormModalProps {
    open: boolean;
    onCancel: () => void;
    onSubmit: (values: any) => Promise<void>;
    initialValues?: any;
    categories: Category[];
}
const { RangePicker } = DatePicker;
const { TextArea } = Input;
const { Title, Text } = Typography;
const EventFormModal = ({ open, onCancel, onSubmit, initialValues, categories }: EventFormModalProps) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [overlapError, setOverlapError] = useState<string | null>(null);
    useEffect(() => {
        if (open) {
            form.resetFields();
            setOverlapError(null);
            if (initialValues) {
                form.setFieldsValue({
                    ...initialValues,
                    dateRange: [
                        dayjs(initialValues.start_date_time),
                        dayjs(initialValues.end_date_time)
                    ],
                    categoryIds: initialValues.categories.map((c: Category) => c.id)
                });
            }
        }
    }, [open, initialValues, form]);
    const checkOverlapForRange = async (start: Dayjs, end: Dayjs) => {
        try {
            const startStr = start.toISOString();
            const endStr = end.toISOString();
            const overlapRes = await checkOverlap({
                start_date_time: startStr,
                end_date_time: endStr
            });
            if (overlapRes.data.overlaps) {
                const conflict = overlapRes.data.conflicting_event;
                if (initialValues && conflict && conflict.id === initialValues.id) {
                    setOverlapError(null);
                } else if (conflict) {
                    setOverlapError(`Time slot unavailable. Overlaps with "${conflict.name}" (${dayjs(conflict.start_date_time).format('MMM D, h:mm a')} - ${dayjs(conflict.end_date_time).format('h:mm a')}).`);
                } else {
                    setOverlapError(null);
                }
            } else {
                setOverlapError(null);
            }
        } catch (err) {
            console.error("Failed to check overlap", err);
        }
    };
    const handleDateChange = (dates: any) => {
        if (dates && dates[0] && dates[1]) {
            checkOverlapForRange(dates[0], dates[1]);
        } else {
            setOverlapError(null);
        }
    };
    const handleOk = async () => {
        try {
            if (overlapError) return;
            const values = await form.validateFields();
            setLoading(true);
            const [start, end] = values.dateRange as [Dayjs, Dayjs];
            const payload = {
                name: values.name,
                description: values.description,
                start_date_time: start.toISOString(),
                end_date_time: end.toISOString(),
                categoryIds: values.categoryIds
            };
            await onSubmit(payload);
            setLoading(false);
        } catch (error) {
            setLoading(false);
        }
    };
    return (
        <Modal
            open={open}
            title={null}
            footer={null}
            closable={false}
            onCancel={onCancel}
            width={600}
            centered
            styles={{
                body: {
                    padding: 0
                }
            }}
            modalRender={(modal) => (
                cloneElement(modal as ReactElement<any>, {
                    style: {
                        ...(modal as any).props.style,
                        borderRadius: '24px',
                        overflow: 'hidden',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.1)'
                    }
                })
            )}
        >
            <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                padding: '24px 32px',
                color: 'white',
                position: 'relative'
            }}>
                <CloseOutlined
                    onClick={onCancel}
                    style={{
                        position: 'absolute',
                        top: '24px',
                        right: '32px',
                        color: 'black',
                        fontSize: '20px',
                        cursor: 'pointer'
                    }}
                />
                <Title level={3} style={{ color: 'white', margin: 0, fontWeight: 600 }}>
                    {initialValues ? "Edit Event" : "Create New Event"}
                </Title>
                <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
                    {initialValues ? "Update the details of your event below." : "Fill in the details to schedule your next big event."}
                </Text>
            </div>
            <div style={{ padding: '32px' }}>
                {overlapError && (
                    <Alert
                        type="warning"
                        showIcon
                        description={overlapError}
                        style={{
                            marginBottom: 24,
                            borderRadius: '12px',
                            border: '1px solid #ffe58f',
                        }}
                    />
                )}
                <Form
                    form={form}
                    layout="vertical"
                    name="eventForm"
                    requiredMark={false}
                >
                    <Form.Item
                        name="name"
                        label={<Text strong style={{ fontSize: '15px' }}>Event Name</Text>}
                        rules={[{ required: true, message: 'Please enter event name' }]}
                    >
                        <Input
                            prefix={<FontSizeOutlined style={{ color: '#bfbfbf' }} />}
                            placeholder=" Annual Tech Conference 2026"
                            size="large"
                            style={{ borderRadius: '12px' }}
                        />
                    </Form.Item>
                    <Row gutter={24}>
                        <Col span={12}>
                            <Form.Item
                                name="dateRange"
                                label={<Text strong>Date & Time</Text>}
                                rules={[{ required: true, message: 'Please select duration' }]}
                            >
                                <RangePicker
                                    showTime={{ format: 'h:mm a', use12Hours: true }}
                                    format="MMM D, h:mm a"
                                    style={{ width: '100%', borderRadius: '12px' }}
                                    size="large"
                                    onChange={handleDateChange}
                                    disabledDate={(current) => current && current < dayjs().startOf('day')}
                                    suffixIcon={<CalendarOutlined style={{ color: '#764ba2' }} />}
                                />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="categoryIds"
                                label={<Text strong>Categories</Text>}
                                rules={[{ required: true, message: 'Select categories', type: 'array' }]}
                            >
                                <Select
                                    mode="multiple"
                                    placeholder="Select tags"
                                    size="large"
                                    style={{ borderRadius: '12px' }}
                                    options={categories.map(c => ({ label: c.name, value: c.id }))}
                                    suffixIcon={<TagOutlined style={{ color: '#764ba2' }} />}
                                    maxTagCount="responsive"
                                />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item
                        name="description"
                        label={<Text strong>Description</Text>}
                    >
                        <TextArea
                            rows={4}
                            placeholder="What is this event about?"
                            style={{ borderRadius: '12px' }}
                            showCount
                            maxLength={500}
                        />
                    </Form.Item>
                    <Divider style={{ margin: '24px 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                        <Button
                            size="large"
                            onClick={onCancel}
                            style={{ borderRadius: '12px', padding: '0 32px' }}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="primary"
                            size="large"
                            onClick={handleOk}
                            loading={loading}
                            disabled={!!overlapError}
                            style={{
                                borderRadius: '12px',
                                padding: '0 32px',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                border: 'none',
                                boxShadow: '0 4px 14px rgba(118, 75, 162, 0.4)'
                            }}
                        >
                            {initialValues ? "Save Changes" : "Create Event"}
                        </Button>
                    </div>
                </Form>
            </div>
        </Modal>
    );
};
export default EventFormModal;