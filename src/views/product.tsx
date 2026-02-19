import { useMemo, useState } from 'react';
import { Alert, Button, Flex, Input, Space, Table, Typography, Image, Tag, Grid, Tooltip } from 'antd';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';

import { useGetProductsQuery } from '../service/product.service';

import type { ProductModel } from '../types/product.type';
import type { ColumnsType } from 'antd/es/table';

import { BASEURL } from '../var/image';

import CreateProductModal from '../components/product/CreateProductModal';
import EditProductModal from '../components/product/EditProductModal';
import DestroyProductModal from '../components/product/DestroyProductModal';

import { ProductAttributesModal } from '../components/product/ProductAttributesModal';
import { ProductVariantsModal } from '../components/product/ProductVariantsModal';

const { Title } = Typography;
const { useBreakpoint } = Grid;

const currency = new Intl.NumberFormat('ru-KZ', {
    style: 'currency',
    currency: 'KZT',
});

const joinUrl = (base: string, path?: string) =>
    `${base.replace(/\/+$/, '')}/${String(path ?? '').replace(/^\/+/, '')}`;

export const ProductView: React.FC = () => {
    const screens = useBreakpoint();
    const isMobile = !screens.md; // xs/sm

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [search, setSearch] = useState('');
    const [createOpen, setCreateOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [editing, setEditing] = useState<ProductModel | null>(null);
    const [destroy, setDestroy] = useState<{
        open: boolean;
        product: ProductModel | null;
    }>({ open: false, product: null });
    const [attrs, setAttrs] = useState<{
        open: boolean;
        productId: number | null;
    }>({ open: false, productId: null });

    const [variants, setVariants] = useState<{
        open: boolean;
        productId: number | null;
        productTitle: string;
    }>({ open: false, productId: null, productTitle: '' });

    const { data, isLoading, isFetching, error } = useGetProductsQuery({
        page,
        limit,
        search: search || undefined,
    });

    const getErrorMessage = (err: any) =>
        err ? (typeof err === 'string' ? err : err?.data?.message || err?.message || 'Ошибка запроса') : null;
    const errMsg = getErrorMessage(error);

    const columns: ColumnsType<ProductModel> = useMemo(
        () => [
            { title: 'ID', dataIndex: 'id', width: 80, responsive: ['md'] }, // скрыть на мобиле
            {
                title: 'Картинки',
                dataIndex: 'images',
                key: 'images',
                width: isMobile ? 84 : 90,
                render: (images: string[] = []) => {
                    if (!images.length) return '—';
                    const urls = images.map((u) => (u.startsWith('http') ? u : joinUrl(BASEURL, u)));
                    return (
                        <Image.PreviewGroup items={urls}>
                            <Image
                                src={urls[0]}
                                width={isMobile ? 64 : 80}
                                height={isMobile ? 64 : 80}
                                style={{ objectFit: 'cover', borderRadius: 6 }}
                                alt='preview'
                                preview={!isMobile}
                            />
                        </Image.PreviewGroup>
                    );
                },
            },
            { title: 'Название', dataIndex: 'title', ellipsis: true },
            {
                title: 'Цена',
                dataIndex: 'price',
                width: 120,
                render: (v: number | string) => <Tag color='blue'>{currency.format(Number(v ?? 0))}</Tag>,
            },
            {
                title: 'Категория',
                dataIndex: ['category', 'name'],
                width: 140,
                render: (_: any, rec) => <Tag color='red'>{rec.category?.name ?? '—'}</Tag>,
            },
            {
                title: 'Описание',
                dataIndex: 'description',
                ellipsis: true,
                responsive: ['md'], // скрыть на мобиле (слишком длинно)
                render: (v: string | undefined) => v ?? '—',
            },
            {
                title: 'Действия',
                key: 'actions',
                width: isMobile ? 130 : 370,
                render: (_, record) =>
                    isMobile ? (
                        <Space>
                            <Tooltip title='Атрибуты'>
                                <Button
                                    size='small'
                                    type='text'
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setAttrs({
                                            open: true,
                                            productId: record.id,
                                        });
                                    }}
                                >
                                    Атр.
                                </Button>
                            </Tooltip>
                            <Tooltip title='Варианты'>
                                <Button
                                    size='small'
                                    type='text'
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setVariants({
                                            open: true,
                                            productId: record.id,
                                            productTitle: record.title,
                                        });
                                    }}
                                >
                                    Вар.
                                </Button>
                            </Tooltip>
                            <Tooltip title='Редактировать'>
                                <Button
                                    size='small'
                                    type='text'
                                    icon={<EditOutlined />}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setEditing(record);
                                        setEditOpen(true);
                                    }}
                                />
                            </Tooltip>
                            <Tooltip title='Удалить'>
                                <Button
                                    size='small'
                                    type='text'
                                    danger
                                    icon={<DeleteOutlined />}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setDestroy({
                                            open: true,
                                            product: record,
                                        });
                                    }}
                                />
                            </Tooltip>
                        </Space>
                    ) : (
                        <Space>
                            <Button
                                onClick={() =>
                                    setAttrs({
                                        open: true,
                                        productId: record.id,
                                    })
                                }
                            >
                                Атрибуты
                            </Button>
                            <Button
                                onClick={() =>
                                    setVariants({
                                        open: true,
                                        productId: record.id,
                                        productTitle: record.title,
                                    })
                                }
                            >
                                Варианты
                            </Button>
                            <Button
                                icon={<EditOutlined />}
                                onClick={() => {
                                    setEditing(record);
                                    setEditOpen(true);
                                }}
                            >
                                Редактировать
                            </Button>
                            <Button
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => setDestroy({ open: true, product: record })}
                            >
                                Удалить
                            </Button>
                        </Space>
                    ),
            },
        ],
        [isMobile],
    );

    return (
        <div>
            {/* Шапка: на мобиле в столбик, поиск на всю ширину */}
            <Flex
                align={isMobile ? 'stretch' : 'center'}
                justify={isMobile ? 'flex-start' : 'space-between'}
                vertical={isMobile}
                gap={isMobile ? 8 : 0}
                style={{ marginBottom: 16 }}
            >
                <Title level={3} style={{ margin: 0 }}>
                    Продукты
                </Title>
                <Flex gap={8} wrap={isMobile} style={{ width: isMobile ? '100%' : 'auto' }}>
                    <Input.Search
                        allowClear
                        placeholder='Поиск по названию/описанию'
                        onSearch={(val) => {
                            setPage(1);
                            setSearch(val.trim());
                        }}
                        style={{ width: isMobile ? '100%' : 320 }}
                        enterButton
                        loading={isFetching}
                    />
                    <Button
                        type='primary'
                        onClick={() => setCreateOpen(true)}
                        style={{ width: isMobile ? '100%' : undefined }}
                    >
                        Создать
                    </Button>
                </Flex>
            </Flex>

            {errMsg ? <Alert type='error' showIcon message={errMsg} style={{ marginBottom: 12 }} /> : null}

            <Table<ProductModel>
                rowKey='id'
                loading={isLoading || isFetching}
                columns={columns}
                dataSource={data?.items ?? []}
                size={isMobile ? 'small' : 'middle'}
                tableLayout={isMobile ? 'fixed' : undefined}
                scroll={isMobile ? { x: 'max-content' } : undefined}
                pagination={
                    isMobile
                        ? {
                              current: data?.page ?? page,
                              pageSize: data?.limit ?? limit,
                              total: data?.total ?? 0,
                              simple: true,
                          }
                        : {
                              current: data?.page ?? page,
                              pageSize: data?.limit ?? limit,
                              total: data?.total ?? 0,
                              showSizeChanger: true,
                              onChange: (p, ps) => {
                                  setPage(p);
                                  setLimit(ps);
                              },
                          }
                }
            />

            <CreateProductModal open={createOpen} close={() => setCreateOpen(false)} />
            <EditProductModal
                open={editOpen}
                close={() => {
                    setEditOpen(false);
                    setEditing(null);
                }}
                product={editing}
            />
            <DestroyProductModal
                open={destroy.open}
                close={() => setDestroy({ open: false, product: null })}
                product={destroy.product}
            />

            {attrs.productId != null && (
                <ProductAttributesModal
                    open={attrs.open}
                    close={() => setAttrs({ open: false, productId: null })}
                    productId={attrs.productId}
                />
            )}

            {variants.productId != null && (
                <ProductVariantsModal
                    open={variants.open}
                    close={() => setVariants({ open: false, productId: null, productTitle: '' })}
                    productId={variants.productId}
                    productTitle={variants.productTitle}
                />
            )}
        </div>
    );
};
