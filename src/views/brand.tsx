// src/views/brand.tsx
import { useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Button,
    Flex,
    Form,
    Image,
    Input,
    Modal,
    Table,
    Upload,
    message,
    Grid,
    Tooltip,
    type UploadFile,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
    EditOutlined,
    DeleteOutlined,
    LoadingOutlined,
    PlusOutlined,
    UploadOutlined,
} from '@ant-design/icons';

import { HeaderPage } from '../components/HeaderPage';
import { BASEURL } from '../var/image';
import type { ModalType } from '../types/modal.type';
import type { BrandModel } from '../types/brand.type';
import {
    useGetBrandsQuery,
    useCreateBrandMutation,
    useUpdateBrandMutation,
    useDeleteBrandMutation,
} from '../service/brand.service';
import type { UploadProps, ModalProps } from 'antd';

const { useBreakpoint } = Grid;

type BeforeUploadFn = NonNullable<UploadProps['beforeUpload']>;
type FileType = Parameters<BeforeUploadFn>[0];

const beforeUpload = (file: FileType) => {
    const isImage =
        file.type === 'image/jpeg' ||
        file.type === 'image/png' ||
        file.type.startsWith('image/');
    if (!isImage) message.error('Можно загружать только изображения (JPG/PNG)');
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) message.error('Изображение должно быть меньше 2MB');
    return isImage && isLt2M;
};

const toAbs = (rel: string) =>
    rel?.startsWith('http') ? rel : `${BASEURL}${rel}`;

// ──────────────────────────────────────────────────────────────────────────────
// Основной экран
// ──────────────────────────────────────────────────────────────────────────────
export const BrandView: React.FC = () => {
    const screens = useBreakpoint();
    const isMobile = !screens.md; // xs/sm
    const { data, isLoading, isFetching, error } = useGetBrandsQuery();

    const [createOpen, setCreateOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [destroyOpen, setDestroyOpen] = useState(false);
    const [current, setCurrent] = useState<BrandModel | null>(null);

    const columns: ColumnsType<BrandModel> = useMemo(
        () => [
            {
                title: 'ID',
                dataIndex: 'id',
                width: 80,
                responsive: ['md'], // скрыть на xs/sm
            },
            {
                title: 'Логотип',
                dataIndex: 'image',
                width: isMobile ? 80 : 110,
                render: (img: string) =>
                    img ? (
                        <Image.PreviewGroup items={[toAbs(img)]}>
                            <Image
                                src={toAbs(img)}
                                width={isMobile ? 56 : 80}
                                height={isMobile ? 56 : 80}
                                style={{ objectFit: 'cover', borderRadius: 6 }}
                                alt='logo'
                                preview={!isMobile} // на телефоне реже нужно превью во весь экран
                            />
                        </Image.PreviewGroup>
                    ) : (
                        '—'
                    ),
            },
            { title: 'Название', dataIndex: 'name', ellipsis: true },
            {
                title: 'Действия',
                key: 'actions',
                width: 100,
                render: (_, rec) =>
                    isMobile ? (
                        // компактные иконки на телефоне
                        <Flex gap={4} wrap='nowrap'>
                            <Tooltip title='Редактировать'>
                                <Button
                                    size='small'
                                    type='text'
                                    icon={<EditOutlined />}
                                    onClick={() => {
                                        setCurrent(rec);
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
                                    onClick={() => {
                                        setCurrent(rec);
                                        setDestroyOpen(true);
                                    }}
                                />
                            </Tooltip>
                        </Flex>
                    ) : (
                        <Flex gap={8}>
                            <Button
                                icon={<EditOutlined />}
                                onClick={() => {
                                    setCurrent(rec);
                                    setEditOpen(true);
                                }}
                            ></Button>
                            <Button
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => {
                                    setCurrent(rec);
                                    setDestroyOpen(true);
                                }}
                            ></Button>
                        </Flex>
                    ),
            },
        ],
        [isMobile],
    );

    const errMsg =
        (error && typeof error === 'object' && 'status' in error
            ? (error as any)?.data?.message || 'Ошибка загрузки'
            : null) || null;

    return (
        <>
            <HeaderPage
                title='Бренды'
                nameButton='Создать бренд'
                create={() => setCreateOpen(true)}
            />

            {errMsg ? (
                <Alert
                    type='error'
                    showIcon
                    message={errMsg}
                    style={{ marginBottom: 12 }}
                />
            ) : null}

            <Table<BrandModel>
                rowKey='id'
                loading={isLoading || isFetching}
                columns={columns}
                dataSource={data ?? []}
                size={isMobile ? 'small' : 'middle'}
                pagination={
                    isMobile
                        ? { pageSize: 10, simple: true }
                        : { pageSize: 20, showSizeChanger: true }
                }
                tableLayout={isMobile ? 'fixed' : undefined}
                scroll={isMobile ? { x: 'max-content' } : undefined}
            />

            <CreateBrand open={createOpen} close={() => setCreateOpen(false)} />

            <EditBrand
                open={editOpen}
                close={() => {
                    setEditOpen(false);
                    setCurrent(null);
                }}
                brand={current}
            />

            <DestroyBrand
                open={destroyOpen}
                close={() => {
                    setDestroyOpen(false);
                    setCurrent(null);
                }}
                brand={current}
            />
        </>
    );
};

// ──────────────────────────────────────────────────────────────────────────────
// Создание
// ──────────────────────────────────────────────────────────────────────────────
const CreateBrand: React.FC<ModalType> = ({ open, close }) => {
    const screens = useBreakpoint();
    const isMobile = !screens.md;

    const [form] = Form.useForm<{ name: string; image: string }>();
    const [loading, setLoading] = useState(false);
    const [preview, setPreview] = useState<string | undefined>(undefined);
    const [createBrand, { isLoading }] = useCreateBrandMutation();

    const onChange: UploadProps['onChange'] = (info) => {
        if (info.file.status === 'uploading') {
            setLoading(true);
            return;
        }
        if (info.file.status === 'done') {
            setLoading(false);
            const url = (info.file.response as { url?: string })?.url;
            if (!url) return message.error('Сервер не вернул URL');
            form.setFieldsValue({ image: url });
            setPreview(toAbs(url));
            message.success('Изображение загружено');
        } else if (info.file.status === 'error') {
            setLoading(false);
            message.error('Ошибка загрузки изображения');
        }
    };

    const onFinish = async (values: { name: string; image: string }) => {
        try {
            await createBrand(values).unwrap();
            message.success('Бренд создан');
            form.resetFields();
            setPreview(undefined);
            close();
        } catch (e: any) {
            message.error(
                e?.data?.message || e?.message || 'Не удалось создать бренд',
            );
        }
    };

    const modalProps: ModalProps = {
        title: 'Создать бренд',
        open,
        onCancel: () => {
            form.resetFields();
            setPreview(undefined);
            close();
        },
        onOk: form.submit,
        okText: 'Создать',
        cancelText: 'Отмена',
        confirmLoading: isLoading,
        width: isMobile ? '100%' : 520,
        centered: true,
    };

    return (
        <Modal {...modalProps}>
            <Form
                layout='vertical'
                form={form}
                onFinish={onFinish}
                size={isMobile ? 'large' : 'middle'}
            >
                <Form.Item
                    name='image'
                    hidden
                    rules={[{ required: true, message: 'Загрузите логотип' }]}
                >
                    <Input type='hidden' />
                </Form.Item>

                <Form.Item
                    label='Логотип'
                    required
                    rules={[
                        {
                            validator: async () =>
                                !form.getFieldValue('image')
                                    ? Promise.reject(
                                          new Error('Загрузите логотип'),
                                      )
                                    : Promise.resolve(),
                        },
                    ]}
                >
                    <Upload
                        name='pictures'
                        action='/api/uploads'
                        listType='picture-card'
                        showUploadList={false}
                        beforeUpload={beforeUpload}
                        onChange={onChange}
                        accept='image/*'
                    >
                        {preview ? (
                            <img
                                src={preview}
                                alt='logo'
                                style={{ width: '100%' }}
                            />
                        ) : (
                            <button
                                type='button'
                                style={{ border: 0, background: 'none' }}
                            >
                                {loading ? (
                                    <LoadingOutlined />
                                ) : (
                                    <PlusOutlined />
                                )}
                                <div style={{ marginTop: 8 }}>
                                    Загрузить логотип
                                </div>
                            </button>
                        )}
                    </Upload>
                </Form.Item>

                <Form.Item
                    name='name'
                    label='Название'
                    rules={[
                        { required: true, message: 'Введите название бренда' },
                        { min: 2, message: 'Минимум 2 символа' },
                    ]}
                >
                    <Input placeholder='Введите название бренда' />
                </Form.Item>
            </Form>
        </Modal>
    );
};

// ──────────────────────────────────────────────────────────────────────────────
// Редактирование
// ──────────────────────────────────────────────────────────────────────────────
type EditProps = ModalType & { brand: BrandModel | null };

const EditBrand: React.FC<EditProps> = ({ open, close, brand }) => {
    const screens = useBreakpoint();
    const isMobile = !screens.md;

    const [form] = Form.useForm<{ name: string; image: string }>();
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    const [updateBrand, { isLoading, error }] = useUpdateBrandMutation();

    useEffect(() => {
        if (!open || !brand) {
            form.resetFields();
            setFileList([]);
            return;
        }
        form.setFieldsValue({ name: brand.name, image: brand.image });
        if (brand.image) {
            setFileList([
                {
                    uid: 'init-1',
                    name: brand.image.split('/').pop() ?? 'logo.png',
                    status: 'done',
                    url: toAbs(brand.image),
                },
            ]);
        }
    }, [open, brand, form]);

    const getErr = () =>
        (error && typeof error === 'object' && 'status' in error
            ? (error as any)?.data?.message || 'Ошибка обновления'
            : null) || null;

    const onChange: UploadProps['onChange'] = ({ file, fileList }) => {
        setFileList(fileList.slice(-1));
        if (file.status === 'done') {
            const url = (file.response as { url?: string })?.url;
            if (url) {
                form.setFieldsValue({ image: url });
                message.success('Изображение загружено');
            }
        } else if (file.status === 'error') {
            message.error('Ошибка загрузки изображения');
        }
    };

    const onFinish = async (values: { name: string; image: string }) => {
        if (!brand) return;
        try {
            await updateBrand({ id: brand.id, data: values }).unwrap();
            message.success('Бренд обновлён');
            close();
        } catch (e: any) {
            message.error(
                e?.data?.message || e?.message || 'Не удалось обновить бренд',
            );
        }
    };

    const modalProps: ModalProps = {
        title: brand ? `Редактировать: ${brand.name}` : 'Редактировать бренд',
        open,
        onCancel: close,
        onOk: form.submit,
        okText: 'Сохранить',
        cancelText: 'Отмена',
        confirmLoading: isLoading,
        width: isMobile ? '100%' : 520,
        centered: true,
    };

    return (
        <Modal {...modalProps}>
            {getErr() ? (
                <Alert
                    type='error'
                    showIcon
                    message={getErr()}
                    style={{ marginBottom: 12 }}
                />
            ) : null}

            <Form
                layout='vertical'
                form={form}
                onFinish={onFinish}
                size={isMobile ? 'large' : 'middle'}
            >
                <Form.Item
                    name='image'
                    hidden
                    rules={[{ required: true, message: 'Загрузите логотип' }]}
                >
                    <Input type='hidden' />
                </Form.Item>

                <Form.Item
                    label='Логотип'
                    required
                    rules={[
                        {
                            validator: async () =>
                                !form.getFieldValue('image')
                                    ? Promise.reject(
                                          new Error('Загрузите логотип'),
                                      )
                                    : Promise.resolve(),
                        },
                    ]}
                >
                    <Upload
                        name='pictures'
                        action='/api/uploads'
                        listType='picture'
                        maxCount={1}
                        accept='image/*'
                        beforeUpload={beforeUpload}
                        onChange={onChange}
                        fileList={fileList}
                        onRemove={() => {
                            form.setFieldsValue({
                                image: undefined as unknown as string,
                            });
                            return true;
                        }}
                    >
                        <Button icon={<UploadOutlined />}>
                            Загрузить изображение
                        </Button>
                    </Upload>
                </Form.Item>

                <Form.Item
                    name='name'
                    label='Название'
                    rules={[
                        { required: true, message: 'Введите название бренда' },
                        { min: 2, message: 'Минимум 2 символа' },
                    ]}
                >
                    <Input />
                </Form.Item>
            </Form>
        </Modal>
    );
};

// ──────────────────────────────────────────────────────────────────────────────
// Удаление
// ──────────────────────────────────────────────────────────────────────────────
type DestroyProps = ModalType & { brand: BrandModel | null };

const DestroyBrand: React.FC<DestroyProps> = ({ open, close, brand }) => {
    const [remove, { isLoading }] = useDeleteBrandMutation();

    const onOk = () => {
        if (!brand) return;
        remove(brand.id)
            .unwrap()
            .then(() => {
                message.success(`Бренд "${brand.name}" удалён`);
                close();
            })
            .catch((err: any) => {
                message.error(
                    err?.data?.message || err?.message || 'Ошибка при удалении',
                );
            });
    };

    const modalProps: ModalProps = {
        title: 'Удалить бренд',
        open,
        onCancel: close,
        onOk,
        okText: 'Удалить',
        cancelText: 'Отмена',
        confirmLoading: isLoading,
        centered: true,
    };

    return (
        <Modal {...modalProps}>
            <p>
                Вы уверены, что хотите удалить бренд <b>{brand?.name}</b>?
            </p>
        </Modal>
    );
};
