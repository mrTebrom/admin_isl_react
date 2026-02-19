import { useMemo, useState } from 'react';
import { Button, Grid, Image, Space, Table, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
    EditOutlined,
    DeleteOutlined,
    AppstoreAddOutlined,
} from '@ant-design/icons';
import { HeaderPage } from '../components/HeaderPage';
import { BASEURL } from '../var/image';
import type { CategoryModel } from '../types/category.type';
import { useGetAllCategoriesQuery } from '../service/category.service';

import CreateCategoryModal from '../components/category/CreateCategoryModal';
import UpdateCategoryModal from '../components/category/UpdateCategoryModal';
import DeleteCategoryModal from '../components/category/DeleteCategoryModal';
import CategoryAttributesModal from '../components/category/CategoryAttributesModal';

const { Text } = Typography;

type State = {
    open: boolean;
    category: CategoryModel | null;
};
export const CategoryView = () => {
    const { data } = useGetAllCategoriesQuery();

    const screens = Grid.useBreakpoint();

    // < md считаем “узким” (xs/sm)
    const isNarrow = !screens.md;

    // включаем горизонтальный скролл только на узких
    const tableScroll = useMemo(
        () => (isNarrow ? { x: 'max-content' } : undefined),
        [isNarrow],
    );

    const [createOpen, setCreateOpen] = useState(false);

    const [update, setUpdate] = useState<State>({
        open: false,
        category: null,
    });
    const showUpdate = (category: CategoryModel) =>
        setUpdate({ open: true, category });
    const hideUpdate = () => setUpdate({ open: false, category: null });

    const [destroy, setDestroy] = useState<State>({
        open: false,
        category: null,
    });
    const showDestroy = (category: CategoryModel) =>
        setDestroy({ open: true, category });
    const hideDestroy = () => setDestroy({ open: false, category: null });

    const [attrs, setAttrs] = useState<{ open: boolean; id: number | null }>({
        open: false,
        id: null,
    });
    const showAttrs = (category: CategoryModel) =>
        setAttrs({ open: true, id: category.id });
    const hideAttrs = () => setAttrs({ open: false, id: null });

    const columns: ColumnsType<CategoryModel> = useMemo(
        () => [
            {
                title: 'ID',
                dataIndex: 'id',
                width: 80,
                align: 'center',
                onCell: () => ({ style: { whiteSpace: 'nowrap' } }),
            },
            {
                title: 'Иконка',
                dataIndex: 'icon',
                width: 100,
                align: 'center',
                render: (icon: string) => (
                    <Image
                        src={BASEURL + icon}
                        alt='category icon'
                        width={50}
                        height={50}
                        style={{ objectFit: 'contain' }}
                        preview={false}
                    />
                ),
                onCell: () => ({ style: { whiteSpace: 'nowrap' } }),
            },
            {
                title: 'Название',
                dataIndex: 'name',
                ellipsis: true,
            },
            {
                title: 'Кол-во товаров',
                dataIndex: ['_count', 'products'],
                width: 120,
                align: 'center',
                render: (value: number) => (
                    <Text
                        style={{
                            display: 'block',
                            width: '100%',
                            textAlign: 'center',
                        }}
                    >
                        {value}
                    </Text>
                ),
            },
            {
                title: 'Кол-во атрибутов',
                dataIndex: ['_count', 'attributes'],
                width: 120,
                align: 'center',
                render: (value: number) => {
                    return (
                        <Text
                            style={{
                                display: 'block',
                                width: '100%',
                                textAlign: 'center',
                            }}
                        >
                            {value}
                        </Text>
                    );
                },
            },
            {
                title: 'Функции',
                align: 'right',
                render: (_: unknown, category: CategoryModel) => (
                    <Space size='small' wrap={false}>
                        <Button
                            icon={<AppstoreAddOutlined />}
                            variant='solid'
                            color='cyan'
                            onClick={() => showAttrs(category)} // откроем модалку атрибутов
                        ></Button>
                        <Button
                            icon={<EditOutlined />}
                            onClick={() => showUpdate(category)}
                        ></Button>
                        <Button
                            icon={<DeleteOutlined />}
                            danger
                            onClick={() => showDestroy(category)}
                        ></Button>
                    </Space>
                ),
                onCell: () => ({ style: { whiteSpace: 'nowrap' } }),
            },
        ],
        [],
    );

    return (
        <div>
            <HeaderPage
                title='Категорий'
                nameButton='Создать категорию'
                create={() => setCreateOpen(true)}
            />

            <CreateCategoryModal
                open={createOpen}
                onClose={() => setCreateOpen(false)}
            />
            <UpdateCategoryModal
                open={update.open}
                onClose={hideUpdate}
                category={update.category}
            />
            <DeleteCategoryModal
                open={destroy.open}
                onClose={hideDestroy}
                category={destroy.category}
            />

            {attrs.id != null && (
                <CategoryAttributesModal
                    open={attrs.open}
                    close={hideAttrs}
                    categoryId={attrs.id}
                />
            )}

            <Table
                dataSource={data}
                columns={columns}
                rowKey='id'
                size='small'
                scroll={tableScroll}
                style={{ width: '100%' }}
            />
        </div>
    );
};
