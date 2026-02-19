// src/views/leader.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
    Button,
    Form,
    Input,
    Modal,
    Select,
    Table,
    Tag,
    message,
    type TableColumnsType,
    type ModalProps,
} from 'antd';
import {
    DeleteOutlined,
    MenuOutlined,
    SearchOutlined,
} from '@ant-design/icons';
import {
    DragDropContext,
    Droppable,
    Draggable,
    type DropResult,
} from '@hello-pangea/dnd';

import { HeaderPage } from '../components/HeaderPage';

import type { ModalType } from '../types/modal.type';
import type { LeaderModel } from '../types/leader.type';
import type { ProductModel } from '../types/product.type';

import {
    useGetLeadersQuery,
    useReorderLeaderMutation,
    useDeleteLeaderMutation,
    useCreateLeaderMutation,
} from '../service/leader.service';
import { useGetProductsQuery } from '../service/product.service';

// ──────────────────────────────────────────────────────────────────────────────
// helpers
// ──────────────────────────────────────────────────────────────────────────────
const arrayMove = <T,>(list: T[], from: number, to: number) => {
    const next = list.slice();
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
};

const DROPPABLE_ID = 'leaders';

// ──────────────────────────────────────────────────────────────────────────────
// основной экран
// ──────────────────────────────────────────────────────────────────────────────
export const LeaderView: React.FC = () => {
    const [addOpen, setAddOpen] = useState(false);

    const { data, isFetching, isLoading, refetch, error } =
        useGetLeadersQuery();
    const [reorderLeader] = useReorderLeaderMutation();
    const [deleteLeader, { isLoading: deleting }] = useDeleteLeaderMutation();

    // Локальные ряды для мгновенного DnD
    const [rows, setRows] = useState<LeaderModel[]>([]);

    useEffect(() => {
        if (!data) return;
        const sorted = [...data].sort((a, b) => a.order - b.order);
        setRows(sorted);
    }, [data]);

    const columns: TableColumnsType<LeaderModel> = useMemo(
        () => [
            // колонка
            {
                title: '',
                key: 'drag',
                width: 48,
                render: () => (
                    <MenuOutlined style={{ cursor: 'grab', opacity: 0.7 }} />
                ),
            },
            {
                title: '№',
                dataIndex: 'order',
                width: 80,
                render: (v: number) => <Tag>{v}</Tag>,
            },
            {
                title: 'ID товара',
                dataIndex: ['product', 'id'],
                width: 120,
            },
            {
                title: 'Название товара',
                dataIndex: ['product', 'title'],
                ellipsis: true,
            },
            {
                title: 'Цена',
                dataIndex: ['product', 'price'],
                width: 140,
                render: (p?: number) =>
                    typeof p === 'number'
                        ? p.toLocaleString('ru-RU') + ' ₽'
                        : '—',
            },
            {
                title: '',
                key: 'actions',
                width: 140,
                render: (_: unknown, record: LeaderModel) => (
                    <Button
                        danger
                        type='primary'
                        icon={<DeleteOutlined />}
                        loading={deleting}
                        onClick={async () => {
                            try {
                                await deleteLeader(record.id).unwrap();
                                message.success('Лидер удалён');
                            } catch (e: any) {
                                message.error(
                                    e?.data?.message ||
                                        e?.message ||
                                        'Не удалось удалить лидера',
                                );
                            }
                        }}
                    >
                        Удалить
                    </Button>
                ),
            },
        ],
        [deleting],
    );

    // DnD: строка
    const DraggableRow: React.FC<any> = (props) => {
        const rowKey = props['data-row-key'] as number;
        const index = rows.findIndex((r) => r.id === rowKey);
        if (index < 0) return <tr {...props} />;

        return (
            <Draggable draggableId={String(rowKey)} index={index}>
                {(provided, snapshot) => (
                    <tr
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...props}
                        style={{
                            ...props.style,
                            ...(snapshot.isDragging
                                ? { background: 'rgba(24,144,255,.08)' }
                                : undefined),
                        }}
                    >
                        {React.Children.map(
                            props.children,
                            (child: any, idx) => {
                                if (idx === 0) {
                                    // содержимое первой ячейки
                                    const cellContent = child.props
                                        .children ?? (
                                        <MenuOutlined
                                            style={{
                                                cursor: 'grab',
                                                opacity: 0.7,
                                            }}
                                        />
                                    );

                                    return React.cloneElement(child, {
                                        children: (
                                            <span {...provided.dragHandleProps}>
                                                {cellContent}
                                            </span>
                                        ),
                                    });
                                }
                                return child;
                            },
                        )}
                    </tr>
                )}
            </Draggable>
        );
    };

    // DnD: оболочка для tbody
    const DroppableBody: React.FC<
        React.HTMLAttributes<HTMLTableSectionElement>
    > = (props) => {
        return (
            <Droppable droppableId={DROPPABLE_ID}>
                {(provided) => (
                    <tbody
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        {...props}
                    >
                        {props.children}
                        {provided.placeholder}
                    </tbody>
                )}
            </Droppable>
        );
    };

    const components = useMemo(
        () => ({
            body: {
                wrapper: DroppableBody,
                row: DraggableRow,
            },
        }),
        [rows],
    );

    const onDragEnd = async (result: DropResult) => {
        const { source, destination, draggableId } = result;
        if (!destination) return;

        const from = source.index;
        const to = destination.index;
        if (from === to) return;

        // оптимистично переставим локально
        const next = arrayMove(rows, from, to).map((r, i) => ({
            ...r,
            order: i + 1,
        }));
        setRows(next);

        try {
            await reorderLeader({
                id: Number(draggableId),
                order: to + 1,
            }).unwrap();
        } catch (e: any) {
            message.error(
                e?.data?.message || e?.message || 'Не удалось изменить порядок',
            );
            refetch(); // откат
        }
    };

    const errMsg =
        (error && typeof error === 'object' && 'status' in error
            ? (error as any)?.data?.message || 'Ошибка загрузки'
            : null) || null;

    return (
        <>
            <HeaderPage
                title='Лидеры продаж'
                nameButton='Добавить лидера'
                create={() => setAddOpen(true)}
            />

            <AddLeaderModal open={addOpen} close={() => setAddOpen(false)} />

            {errMsg ? (
                <div style={{ marginBottom: 12 }}>
                    <Tag color='error'>{errMsg}</Tag>
                </div>
            ) : null}

            <DragDropContext onDragEnd={onDragEnd}>
                <Table<LeaderModel>
                    rowKey='id'
                    loading={(isLoading || isFetching) && rows.length === 0}
                    columns={columns}
                    dataSource={rows}
                    pagination={false}
                    components={components}
                />
            </DragDropContext>
        </>
    );
};

// ──────────────────────────────────────────────────────────────────────────────
// Модалка добавления лидера
// ──────────────────────────────────────────────────────────────────────────────
const AddLeaderModal: React.FC<ModalType> = ({ open, close }) => {
    const [form] = Form.useForm<{ productId: number }>();

    const { data: leaders } = useGetLeadersQuery();
    const { data: productsData, isLoading: loadingProducts } =
        useGetProductsQuery();

    const [createLeader, { isLoading }] = useCreateLeaderMutation();

    const products: ProductModel[] = useMemo(() => {
        if (!productsData) return [];
        const maybeAny = productsData as any;
        if (Array.isArray(maybeAny)) return maybeAny as ProductModel[];
        if (Array.isArray(maybeAny?.items))
            return maybeAny.items as ProductModel[];
        return [];
    }, [productsData]);

    const [search, setSearch] = useState('');
    const filtered = useMemo(() => {
        if (!search) return products;
        const s = search.toLowerCase().trim();
        return products.filter((p) => {
            const inTitle = p.title?.toLowerCase().includes(s);
            const inId = String(p.id).includes(s);
            return inTitle || inId;
        });
    }, [products, search]);

    const onFinish = async (values: { productId: number }) => {
        const nextOrder =
            (leaders?.length ? Math.max(...leaders.map((l) => l.order)) : 0) +
            1;

        try {
            await createLeader({
                productId: Number(values.productId),
                order: nextOrder,
            }).unwrap();

            message.success('Лидер создан');
            form.resetFields();
            close();
        } catch (e: any) {
            message.error(
                e?.data?.message || e?.message || 'Не удалось создать лидера',
            );
        }
    };

    const modalProps: ModalProps = {
        title: 'Добавить лидера',
        open,
        onCancel: () => {
            form.resetFields();
            close();
        },
        onOk: form.submit,
        okText: 'Создать',
        cancelText: 'Отмена',
        confirmLoading: isLoading,
    };

    return (
        <Modal {...modalProps}>
            <Form form={form} layout='vertical' onFinish={onFinish}>
                <Form.Item
                    label='Поиск товара'
                    tooltip='Ищет по названию и ID локально по загруженному списку'
                >
                    <Input
                        prefix={<SearchOutlined />}
                        placeholder='Начните вводить название или ID'
                        allowClear
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </Form.Item>

                <Form.Item
                    name='productId'
                    label='Выберите товар'
                    rules={[{ required: true, message: 'Выберите товар' }]}
                >
                    <Select
                        showSearch
                        placeholder='Товар'
                        loading={loadingProducts}
                        optionFilterProp='label'
                        options={filtered.map((p) => ({
                            value: p.id,
                            label: `#${p.id} — ${p.title}`,
                        }))}
                        filterOption={(input, option) =>
                            (option?.label as string)
                                ?.toLowerCase()
                                .includes(input.toLowerCase())
                        }
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
};
