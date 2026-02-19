import React, { useState } from 'react';
import { Modal, Table, Button, Form, Input, InputNumber, Space, message, Popconfirm, Typography, Divider } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
    useGetProductVariantsQuery,
    useCreateProductVariantMutation,
    useUpdateProductVariantMutation,
    useDeleteProductVariantMutation,
} from '../../service/product.service';
import type { ProductModel } from '../../types/product.type';

const { Title } = Typography;

interface ProductVariantsModalProps {
    open: boolean;
    close: () => void;
    productId: number;
    productTitle: string;
}

export const ProductVariantsModal: React.FC<ProductVariantsModalProps> = ({ open, close, productId, productTitle }) => {
    const [editingVariant, setEditingVariant] = useState<ProductModel | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [form] = Form.useForm();

    // RTK Query hooks
    const {
        data: variants = [],
        isLoading,
        error,
    } = useGetProductVariantsQuery(productId, {
        skip: !open || !productId,
    });

    const [createVariant, { isLoading: isCreating }] = useCreateProductVariantMutation();
    const [updateVariant, { isLoading: isUpdating }] = useUpdateProductVariantMutation();
    const [deleteVariant, { isLoading: isDeleting }] = useDeleteProductVariantMutation();

    // Показать ошибку если есть
    React.useEffect(() => {
        if (error) {
            message.error('Ошибка загрузки вариантов');
        }
    }, [error]);

    // Создание варианта
    const handleCreateVariant = async (values: any) => {
        try {
            await createVariant({
                parentId: productId,
                data: values,
            }).unwrap();

            message.success('Вариант создан');
            setShowForm(false);
            form.resetFields();
        } catch (error) {
            message.error('Ошибка создания варианта');
        }
    };

    // Обновление варианта
    const handleUpdateVariant = async (values: any) => {
        if (!editingVariant) return;

        try {
            await updateVariant({
                variantId: editingVariant.id,
                data: values,
            }).unwrap();

            message.success('Вариант обновлен');
            setEditingVariant(null);
            setShowForm(false);
            form.resetFields();
        } catch (error) {
            message.error('Ошибка обновления варианта');
        }
    };

    // Удаление варианта
    const handleDeleteVariant = async (variantId: number) => {
        try {
            await deleteVariant(variantId).unwrap();
            message.success('Вариант удален');
        } catch (error) {
            message.error('Ошибка удаления варианта');
        }
    };

    const columns: ColumnsType<ProductModel> = [
        {
            title: 'Название варианта',
            dataIndex: 'variantName',
            key: 'variantName',
        },
        {
            title: 'Цена',
            dataIndex: 'price',
            key: 'price',
            render: (price: number | string) => {
                const numPrice = typeof price === 'string' ? parseFloat(price) : price;
                return `${numPrice.toLocaleString()} ₸`;
            },
        },
        {
            title: 'Артикул',
            dataIndex: 'sku',
            key: 'sku',
            render: (sku: string) => sku || '—',
        },
        {
            title: 'Остаток',
            dataIndex: 'stock',
            key: 'stock',
            render: (stock: number) => stock ?? '—',
        },
        {
            title: 'Действия',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    <Button
                        type='link'
                        icon={<EditOutlined />}
                        onClick={() => {
                            setEditingVariant(record);
                            setShowForm(true);
                            form.setFieldsValue(record);
                        }}
                    >
                        Изменить
                    </Button>
                    <Popconfirm
                        title='Удалить вариант?'
                        description='Это действие нельзя отменить'
                        onConfirm={() => handleDeleteVariant(record.id)}
                        okText='Да'
                        cancelText='Нет'
                    >
                        <Button type='link' danger icon={<DeleteOutlined />}>
                            Удалить
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const handleFormSubmit = (values: any) => {
        if (editingVariant) {
            handleUpdateVariant(values);
        } else {
            handleCreateVariant(values);
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingVariant(null);
        form.resetFields();
    };

    return (
        <Modal title={`Варианты товара: ${productTitle}`} open={open} onCancel={close} width={800} footer={null}>
            <div style={{ marginBottom: 16 }}>
                <Button type='primary' icon={<PlusOutlined />} onClick={() => setShowForm(true)}>
                    Добавить вариант
                </Button>
            </div>

            {showForm && (
                <>
                    <Title level={5}>{editingVariant ? 'Редактировать вариант' : 'Новый вариант'}</Title>
                    <Form form={form} layout='vertical' onFinish={handleFormSubmit} style={{ marginBottom: 24 }}>
                        <Form.Item
                            name='variantName'
                            label='Название варианта'
                            rules={[{ required: true, message: 'Введите название варианта' }]}
                        >
                            <Input placeholder='Например: Зимний, Летний, Всесезонный' />
                        </Form.Item>

                        <Form.Item name='price' label='Цена' rules={[{ required: true, message: 'Введите цену' }]}>
                            <InputNumber<number>
                                style={{ width: '100%' }}
                                min={0}
                                precision={2}
                                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                parser={(value) => Number(value!.replace(/\$\s?|(,*)/g, ''))}
                                addonAfter='₸'
                            />
                        </Form.Item>

                        <Form.Item name='sku' label='Артикул'>
                            <Input placeholder='Уникальный код товара' />
                        </Form.Item>

                        <Form.Item name='stock' label='Количество на складе'>
                            <InputNumber style={{ width: '100%' }} min={0} />
                        </Form.Item>

                        <Form.Item name='description' label='Описание'>
                            <Input.TextArea rows={3} placeholder='Дополнительное описание варианта' />
                        </Form.Item>

                        <Form.Item>
                            <Space>
                                <Button type='primary' htmlType='submit' loading={isCreating || isUpdating}>
                                    {editingVariant ? 'Обновить' : 'Создать'}
                                </Button>
                                <Button onClick={handleCancel}>Отмена</Button>
                            </Space>
                        </Form.Item>
                    </Form>
                    <Divider />
                </>
            )}

            <Table
                columns={columns}
                dataSource={variants}
                loading={isLoading || isDeleting}
                rowKey='id'
                pagination={false}
                locale={{ emptyText: 'Нет вариантов' }}
            />
        </Modal>
    );
};
