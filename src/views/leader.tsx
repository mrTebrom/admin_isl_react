// src/views/leader.tsx
import React, { useContext, useMemo } from 'react';
import {
    HolderOutlined,
    PlusOutlined,
    ArrowUpOutlined,
    ArrowDownOutlined,
    DeleteOutlined,
} from '@ant-design/icons';
import { DndContext, type DragEndEvent } from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
    arrayMove,
    SortableContext,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
    Button,
    Form,
    Modal,
    Select,
    Table,
    Tag,
    message,
    Grid,
    Tooltip,
    Popconfirm,
    Image, // ← добавили
    type ModalProps,
    type TableColumnsType,
} from 'antd';

import {
    useGetLeadersQuery,
    useReorderLeaderMutation,
    useCreateLeaderMutation,
    useDeleteLeaderMutation,
} from '../service/leader.service';
import { useGetProductsQuery } from '../service/product.service';

import type { LeaderModel } from '../types/leader.type';
import type { ProductModel } from '../types/product.type';
import { BASEURL } from '../var/image'; // ← чтобы склеить относительные пути

const { useBreakpoint } = Grid;

const joinUrl = (base: string, path?: string) =>
    path?.startsWith('http')
        ? path
        : `${base.replace(/\/+$/, '')}/${String(path ?? '').replace(
              /^\/+/,
              '',
          )}`;

type DndListeners = Record<string, Function>;

interface RowContextProps {
    setActivatorNodeRef?: (element: HTMLElement | null) => void;
    listeners?: DndListeners;
}
const RowContext = React.createContext<RowContextProps>({});

// ─ drag handle (desktop)
const DragHandle: React.FC = () => {
    const { setActivatorNodeRef, listeners } = useContext(RowContext);
    return (
        <Button
            type='text'
            size='small'
            icon={<HolderOutlined />}
            style={{ cursor: 'move' }}
            ref={setActivatorNodeRef}
            {...(listeners as any)}
        />
    );
};

// ─ dnd row wrapper
interface RowProps extends React.HTMLAttributes<HTMLTableRowElement> {
    'data-row-key': string | number;
}
const Row: React.FC<RowProps> = (props) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        setActivatorNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: props['data-row-key'] });

    const style: React.CSSProperties = {
        ...props.style,
        transform: CSS.Translate.toString(transform),
        transition,
        ...(isDragging
            ? {
                  position: 'relative',
                  zIndex: 900,
                  background: 'rgba(24,144,255,.06)',
              }
            : {}),
    };

    const contextValue = useMemo<RowContextProps>(
        () => ({ setActivatorNodeRef, listeners }),
        [setActivatorNodeRef, listeners],
    );

    return (
        <RowContext.Provider value={contextValue}>
            <tr {...props} ref={setNodeRef} style={style} {...attributes} />
        </RowContext.Provider>
    );
};

// ─ главный экран
export const LeaderView: React.FC = () => {
    const screens = useBreakpoint();
    const isMobile = !screens.md; // xs/sm

    const { data: leaders = [], isFetching, isLoading } = useGetLeadersQuery();
    const [reorderLeader] = useReorderLeaderMutation();
    const [deleteLeader, { isLoading: deleting }] = useDeleteLeaderMutation();
    const [createOpen, setCreateOpen] = React.useState(false);
    const [dataSource, setDataSource] = React.useState<LeaderModel[]>([]);

    React.useEffect(() => {
        const sorted = [...leaders].sort((a, b) => a.order - b.order);
        setDataSource(sorted);
    }, [leaders]);

    // безопасный плейсхолдер
    const emptyText = (
        <div style={{ pointerEvents: 'none', padding: '24px 0', opacity: 0.7 }}>
            Список лидеров пуст. Нажмите «Добавить лидера».
        </div>
    );

    // перемещение (общая функция)
    const moveRow = async (rowId: number, toIndex: number) => {
        setDataSource((prev) => {
            const from = prev.findIndex((r) => r.id === rowId);
            if (from < 0 || toIndex < 0 || toIndex >= prev.length) return prev;

            const optimist = arrayMove(prev, from, toIndex).map((it, idx) => ({
                ...it,
                order: idx + 1,
            }));
            reorderLeader({ id: rowId, order: toIndex + 1 })
                .unwrap()
                .catch((e: any) => {
                    message.error(
                        e?.data?.message ||
                            e?.message ||
                            'Не удалось изменить порядок',
                    );
                    setDataSource(
                        [...leaders].sort((a, b) => a.order - b.order),
                    );
                });

            return optimist;
        });
    };

    // drag end (desktop)
    const onDragEnd = async ({ active, over }: DragEndEvent) => {
        if (!over || active.id === over.id) return;
        const to = dataSource.findIndex((r) => r.id === over.id);
        await moveRow(Number(active.id), to);
    };

    // колонки
    const columns = useMemo<TableColumnsType<LeaderModel>>(() => {
        const base: TableColumnsType<LeaderModel> = [
            !isMobile
                ? {
                      key: 'sort',
                      align: 'center',
                      width: 60,
                      render: () => <DragHandle />,
                  }
                : { key: 'sort-mobile', width: 1, render: () => null },

            {
                title: '№',
                dataIndex: 'order',
                width: 70,
                render: (v: number) => <Tag>{v}</Tag>,
            },

            // Картинка товара
            {
                title: 'Картинка',
                key: 'image',
                width: isMobile ? 86 : 110,
                render: (_: any, rec: LeaderModel) => {
                    const img = rec?.product?.images?.[0] as string | undefined;
                    if (!img) return '—';
                    const url = joinUrl(BASEURL, img);
                    return (
                        <Image
                            src={url}
                            alt='preview'
                            width={isMobile ? 64 : 80}
                            height={isMobile ? 64 : 80}
                            style={{ objectFit: 'cover', borderRadius: 6 }}
                            preview={!isMobile}
                        />
                    );
                },
            },

            { title: 'ID', dataIndex: 'id', width: 100, responsive: ['md'] },
            {
                title: 'ID товара',
                dataIndex: ['product', 'id'],
                width: 120,
                responsive: ['md'],
            },
            {
                title: 'Название',
                dataIndex: ['product', 'title'],
            },

            {
                title: 'Действия',
                key: 'actions',
                width: isMobile ? 140 : 160,
                align: 'right' as const,
                render: (_: any, rec: LeaderModel, idx: number) => {
                    const disableUp = idx === 0;
                    const disableDown = idx === dataSource.length - 1;

                    return isMobile ? (
                        <>
                            <Tooltip title='Вверх'>
                                <Button
                                    size='small'
                                    type='text'
                                    icon={<ArrowUpOutlined />}
                                    disabled={disableUp}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (!disableUp)
                                            moveRow(rec.id, idx - 1);
                                    }}
                                />
                            </Tooltip>
                            <Tooltip title='Вниз'>
                                <Button
                                    size='small'
                                    type='text'
                                    icon={<ArrowDownOutlined />}
                                    disabled={disableDown}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (!disableDown)
                                            moveRow(rec.id, idx + 1);
                                    }}
                                />
                            </Tooltip>
                            <Popconfirm
                                title='Удалить лидера?'
                                okText='Удалить'
                                cancelText='Отмена'
                                okButtonProps={{
                                    danger: true,
                                    loading: deleting,
                                }}
                                onConfirm={async () => {
                                    try {
                                        await deleteLeader(rec.id).unwrap();
                                        message.success('Лидер удалён');
                                    } catch (e: any) {
                                        message.error(
                                            e?.data?.message ||
                                                e?.message ||
                                                'Ошибка удаления',
                                        );
                                    }
                                }}
                            >
                                <Button
                                    size='small'
                                    type='text'
                                    danger
                                    icon={<DeleteOutlined />}
                                />
                            </Popconfirm>
                        </>
                    ) : (
                        <Popconfirm
                            title='Удалить лидера?'
                            okText='Удалить'
                            cancelText='Отмена'
                            okButtonProps={{ danger: true, loading: deleting }}
                            onConfirm={async () => {
                                try {
                                    await deleteLeader(rec.id).unwrap();
                                    message.success('Лидер удалён');
                                } catch (e: any) {
                                    message.error(
                                        e?.data?.message ||
                                            e?.message ||
                                            'Ошибка удаления',
                                    );
                                }
                            }}
                        >
                            <Button
                                size='small'
                                danger
                                icon={<DeleteOutlined />}
                            >
                                Удалить
                            </Button>
                        </Popconfirm>
                    );
                },
            },
        ].filter(Boolean) as TableColumnsType<LeaderModel>;

        return base;
    }, [isMobile, dataSource.length, deleteLeader, deleting]);

    return (
        <>
            <div
                style={{
                    display: 'flex',
                    gap: 8,
                    justifyContent: 'space-between',
                    marginBottom: 16,
                    flexWrap: isMobile ? 'wrap' : 'nowrap',
                }}
            >
                <h2 style={{ margin: 0 }}>Лидеры продаж</h2>
                <Button
                    type='primary'
                    icon={<PlusOutlined />}
                    onClick={() => setCreateOpen(true)}
                >
                    Добавить лидера
                </Button>
            </div>

            {isMobile ? (
                // Мобильный режим: без DnD, только кнопки ↑ ↓
                <Table<LeaderModel>
                    rowKey='id'
                    columns={columns}
                    dataSource={dataSource}
                    pagination={false}
                    loading={
                        (isLoading || isFetching) && dataSource.length === 0
                    }
                    locale={{ emptyText }}
                    size='small'
                    tableLayout='fixed'
                    style={{ position: 'relative', zIndex: 1 }}
                    scroll={{ x: 'max-content' }} // ← добавили
                />
            ) : (
                // Десктоп: DnD включен
                <DndContext
                    modifiers={[restrictToVerticalAxis]}
                    onDragEnd={onDragEnd}
                >
                    <SortableContext
                        items={dataSource.map((i) => i.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        <Table<LeaderModel>
                            rowKey='id'
                            components={{ body: { row: Row } }}
                            columns={columns}
                            dataSource={dataSource}
                            pagination={false}
                            loading={
                                (isLoading || isFetching) &&
                                dataSource.length === 0
                            }
                            locale={{ emptyText }}
                            style={{ position: 'relative', zIndex: 1 }}
                        />
                    </SortableContext>
                </DndContext>
            )}

            <AddLeaderModal
                open={createOpen}
                onClose={() => setCreateOpen(false)}
                existing={dataSource}
            />
        </>
    );
};

// ─ модалка добавления лидера
interface AddLeaderModalProps {
    open: boolean;
    onClose: () => void;
    existing: LeaderModel[];
}
const AddLeaderModal: React.FC<AddLeaderModalProps> = ({
    open,
    onClose,
    existing,
}) => {
    const [form] = Form.useForm<{ productId: number }>();
    const [createLeader, { isLoading }] = useCreateLeaderMutation();
    const { data: productsResp, isLoading: loadingProducts } =
        useGetProductsQuery();

    const products: ProductModel[] = useMemo(() => {
        const any = productsResp as any;
        if (!any) return [];
        if (Array.isArray(any)) return any as ProductModel[];
        if (Array.isArray(any?.items)) return any.items as ProductModel[];
        return [];
    }, [productsResp]);

    const excludedProductIds = useMemo(
        () => new Set(existing.map((l) => l.productId)),
        [existing],
    );
    const candidateProducts = useMemo(
        () => products.filter((p) => !excludedProductIds.has(p.id)),
        [products, excludedProductIds],
    );

    // опции с мини-картинкой
    const options = useMemo(
        () =>
            candidateProducts.map((p) => {
                const img = p?.images?.[0] as string | undefined;
                const url = img ? joinUrl(BASEURL, img) : undefined;
                return {
                    value: p.id,
                    // label как ReactNode
                    label: (
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                            }}
                        >
                            {url ? (
                                <Image
                                    src={url}
                                    alt='prev'
                                    width={28}
                                    height={28}
                                    style={{
                                        objectFit: 'cover',
                                        borderRadius: 4,
                                        flex: '0 0 28px',
                                    }}
                                />
                            ) : (
                                <div
                                    style={{
                                        width: 28,
                                        height: 28,
                                        borderRadius: 4,
                                        background: 'rgba(0,0,0,.06)',
                                        flex: '0 0 28px',
                                    }}
                                />
                            )}
                            <span>
                                #{p.id} — {p.title}
                            </span>
                            <span>{p.title}</span>
                        </div>
                    ),
                    // для поиска по тексту
                    text: `#${p.id} — ${p.title}`,
                };
            }),
        [candidateProducts],
    );

    const nextOrder = useMemo(() => {
        if (!existing?.length) return 1;
        return Math.max(...existing.map((l) => l.order)) + 1;
    }, [existing]);

    const onFinish = async (values: { productId: number }) => {
        try {
            await createLeader({
                productId: Number(values.productId),
                order: nextOrder,
            }).unwrap();
            message.success('Лидер добавлен');
            form.resetFields();
            onClose();
        } catch (e: any) {
            message.error(
                e?.data?.message || e?.message || 'Не удалось добавить лидера',
            );
        }
    };

    const modalProps: ModalProps = {
        title: 'Добавить лидера',
        open,
        onCancel: () => {
            form.resetFields();
            onClose();
        },
        onOk: form.submit,
        okText: 'Создать',
        cancelText: 'Отмена',
        confirmLoading: isLoading,
        zIndex: 2000,
        centered: true,
    };

    return (
        <Modal {...modalProps}>
            <Form form={form} layout='vertical' onFinish={onFinish}>
                <Form.Item
                    name='productId'
                    label='Товар'
                    rules={[{ required: true, message: 'Выберите товар' }]}
                >
                    <Select
                        showSearch
                        placeholder={
                            loadingProducts
                                ? 'Загрузка...'
                                : 'Начните вводить название или ID'
                        }
                        loading={loadingProducts}
                        options={options}
                        // искать по тексту из options.text
                        optionFilterProp='children'
                        filterOption={(input, option) => {
                            // @ts-ignore
                            const text: string = option?.text || '';
                            return text
                                .toLowerCase()
                                .includes(input.toLowerCase());
                        }}
                        getPopupContainer={(trigger) => trigger.parentElement!}
                    />
                </Form.Item>

                <div style={{ fontSize: 12, opacity: 0.7 }}>
                    Будет добавлен в конец списка (порядок <b>{nextOrder}</b>).
                    Порядок можно менять перетаскиванием (на ПК) или кнопками
                    (на телефоне).
                </div>
            </Form>
        </Modal>
    );
};
