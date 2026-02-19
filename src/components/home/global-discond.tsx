// src/components/home/global-discond.tsx
import {
    Button,
    Form,
    InputNumber,
    Select,
    Typography,
    Alert,
    message,
    Switch,
} from 'antd';
import { useGetCurrentDiscontQuery } from '../../service/globalDiscont.service';
import axios from 'axios';
import { useState } from 'react';

const { Text } = Typography;

const DISCONT_TYPE = [
    { label: 'Обычная', value: 'discont' },
    { label: 'Скрытая', value: 'invisible' },
];

const MODE = [
    { label: 'Процент', value: 'PERCENT' },
    { label: 'Фиксированная сумма', value: 'FIXED' },
];

export const GlobalDiscountControl = () => {
    const { data, refetch } = useGetCurrentDiscontQuery();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const onDisable = async () => {
        if (!data) return;
        setLoading(true);
        try {
            await axios.delete(`/api/global-discont/${data.id}`);
            message.success('Скидка отключена');
            refetch();
        } catch (err) {
            message.error('Ошибка при отключении');
        } finally {
            setLoading(false);
        }
    };

    const onFinish = async (values: any) => {
        setLoading(true);
        try {
            await axios.post('/api/global-discont', values);
            message.success('Скидка создана');
            form.resetFields();
            refetch();
        } catch (err) {
            message.error('Ошибка при создании');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                border: '1px solid #eee',
                borderRadius: 8,
                padding: 24,
                marginBottom: 24,
                background: '#fafafa',
            }}
        >
            <Typography.Title level={4}>
                Управление глобальной скидкой
            </Typography.Title>

            {data ? (
                <Alert
                    message={`Текущая скидка: ${
                        data.discountMode === 'PERCENT'
                            ? `${data.value}%`
                            : `−${Number(data.value).toFixed(2)}₽`
                    }`}
                    description={
                        <div>
                            <Text>Тип: {data.discont}</Text>
                            <br />
                            <Text>Режим: {data.discountMode}</Text>
                            <br />
                            <Button
                                onClick={onDisable}
                                loading={loading}
                                danger
                            >
                                Отключить скидку
                            </Button>
                        </div>
                    }
                    type='success'
                    showIcon
                    style={{ marginBottom: 24 }}
                />
            ) : (
                <Alert
                    message='Скидка не активна'
                    type='info'
                    showIcon
                    style={{ marginBottom: 24 }}
                />
            )}

            <Form
                layout='vertical'
                form={form}
                onFinish={onFinish}
                initialValues={{
                    discont: 'discont',
                    discountMode: 'PERCENT',
                    value: 10,
                    isActive: true,
                }}
            >
                <Form.Item label='Тип скидки' name='discont'>
                    <Select options={DISCONT_TYPE} />
                </Form.Item>

                <Form.Item label='Режим' name='discountMode'>
                    <Select options={MODE} />
                </Form.Item>

                <Form.Item
                    label='Значение'
                    name='value'
                    rules={[{ required: true, message: 'Введите значение' }]}
                >
                    <InputNumber
                        min={0}
                        step={0.01}
                        style={{ width: '100%' }}
                    />
                </Form.Item>

                <Form.Item
                    style={{ display: 'none' }}
                    label='Сделать активной'
                    name='isActive'
                    valuePropName='checked'
                >
                    <Switch />
                </Form.Item>

                <Form.Item>
                    <Button type='primary' htmlType='submit' loading={loading}>
                        Создать скидку
                    </Button>
                </Form.Item>
            </Form>
        </div>
    );
};
