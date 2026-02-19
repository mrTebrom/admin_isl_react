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
    Typography,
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
import type { UploadProps, ModalProps } from 'antd';
import type { SliderModel } from '../types/slider.type';
import {
    useGetSlidersQuery,
    useCreateSliderMutation,
    useUpdateSliderMutation,
    useDeleteSliderMutation,
} from '../service/slider.service';

const { useBreakpoint } = Grid;
const { Paragraph } = Typography;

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
export const SliderView: React.FC = () => {
    const screens = useBreakpoint();
    const isMobile = !screens.md; // xs/sm

    const [createOpen, setCreateOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [destroyOpen, setDestroyOpen] = useState(false);
    const [current, setCurrent] = useState<SliderModel | null>(null);

    const { data, isLoading, isFetching, error } = useGetSlidersQuery();

    const columns: ColumnsType<SliderModel> = useMemo(
        () => [
            { title: 'ID', dataIndex: 'id', width: 80, responsive: ['md'] },
            {
                title: 'Картинка',
                dataIndex: 'image',
                width: isMobile ? 100 : 120,
                render: (img: string) =>
                    img ? (
                        <Image.PreviewGroup items={[toAbs(img)]}>
                            <Image
                                src={toAbs(img)}
                                width={isMobile ? 84 : 100}
                                height={isMobile ? 48 : 60}
                                style={{ objectFit: 'cover', borderRadius: 6 }}
                                alt='slide'
                                preview={!isMobile}
                            />
                        </Image.PreviewGroup>
                    ) : (
                        '—'
                    ),
            },
            {
                title: 'ALT',
                dataIndex: 'alt',
                ellipsis: true,
                width: isMobile ? 180 : undefined,
                render: (val: string) => (
                    <Paragraph
                        style={{ margin: 0 }}
                        ellipsis={{ rows: 1, tooltip: val }}
                    >
                        {val}
                    </Paragraph>
                ),
            },
            {
                title: 'Ссылка',
                dataIndex: 'link',
                ellipsis: true,
                width: isMobile ? 200 : undefined,
                render: (link?: string | null) =>
                    link ? (
                        <Paragraph
                            style={{ margin: 0 }}
                            ellipsis={{ rows: 1, tooltip: link }}
                        >
                            {/* оставляем как есть: абсолютная будет работать, относительная откроется относительно текущего домена админки */}
                            <a href={link} target='_blank' rel='noreferrer'>
                                {link}
                            </a>
                        </Paragraph>
                    ) : (
                        '—'
                    ),
            },
            {
                title: 'Действия',
                key: 'actions',
                width: isMobile ? 120 : 220,
                render: (_, rec) =>
                    isMobile ? (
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
                            >
                                Редактировать
                            </Button>
                            <Button
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => {
                                    setCurrent(rec);
                                    setDestroyOpen(true);
                                }}
                            >
                                Удалить
                            </Button>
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
                title='Слайдер'
                nameButton='Добавить слайд'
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

            <Table<SliderModel>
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

            <CreateSlide open={createOpen} close={() => setCreateOpen(false)} />

            <EditSlide
                open={editOpen}
                close={() => {
                    setEditOpen(false);
                    setCurrent(null);
                }}
                slide={current}
            />

            <DestroySlide
                open={destroyOpen}
                close={() => {
                    setDestroyOpen(false);
                    setCurrent(null);
                }}
                slide={current}
            />
        </>
    );
};

// ──────────────────────────────────────────────────────────────────────────────
// Создание
// ──────────────────────────────────────────────────────────────────────────────
const CreateSlide: React.FC<ModalType> = ({ open, close }) => {
    const screens = useBreakpoint();
    const isMobile = !screens.md;

    const [form] = Form.useForm<{ image: string; alt: string; link: string }>();
    const [loading, setLoading] = useState(false);
    const [preview, setPreview] = useState<string | undefined>(undefined);
    const [createSlider, { isLoading }] = useCreateSliderMutation();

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

    const onFinish = async (values: {
        image: string;
        alt: string;
        link: string;
    }) => {
        try {
            await createSlider(values).unwrap();
            message.success('Слайд создан');
            form.resetFields();
            setPreview(undefined);
            close();
        } catch (e: any) {
            message.error(
                e?.data?.message || e?.message || 'Не удалось создать слайд',
            );
        }
    };

    const modalProps: ModalProps = {
        title: 'Добавить слайд',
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
        destroyOnClose: true,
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
                    rules={[
                        { required: true, message: 'Загрузите изображение' },
                    ]}
                >
                    <Input type='hidden' />
                </Form.Item>

                <Form.Item
                    label='Изображение'
                    required
                    rules={[
                        {
                            validator: async () =>
                                !form.getFieldValue('image')
                                    ? Promise.reject(
                                          new Error('Загрузите изображение'),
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
                                alt='slide'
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
                                    Загрузить картинку
                                </div>
                            </button>
                        )}
                    </Upload>
                </Form.Item>

                <Form.Item
                    name='alt'
                    label='ALT (описание изображения)'
                    rules={[
                        { required: true, message: 'Укажите alt' },
                        { min: 2, message: 'Минимум 2 символа' },
                    ]}
                >
                    <Input placeholder='Короткое описание изображения' />
                </Form.Item>

                <Form.Item
                    name='link'
                    label='Ссылка'
                    tooltip='Можно указать абсолютный URL (https://...) или относительный путь (/catalog)'
                    rules={[
                        { required: true, message: 'Укажите ссылку' },
                        {
                            validator: async (_, value?: string) => {
                                if (!value)
                                    return Promise.reject(
                                        new Error('Укажите ссылку'),
                                    );
                                if (/^https?:\/\//i.test(value))
                                    return Promise.resolve();
                                if (value.startsWith('/'))
                                    return Promise.resolve();
                                return Promise.reject(
                                    new Error(
                                        'Введите корректную ссылку: https://… или /route',
                                    ),
                                );
                            },
                        },
                    ]}
                >
                    <Input placeholder='https://... или /...' />
                </Form.Item>
            </Form>
        </Modal>
    );
};

// ──────────────────────────────────────────────────────────────────────────────
// Редактирование
// ──────────────────────────────────────────────────────────────────────────────
type EditProps = ModalType & { slide: SliderModel | null };

const EditSlide: React.FC<EditProps> = ({ open, close, slide }) => {
    const screens = useBreakpoint();
    const isMobile = !screens.md;

    const [form] = Form.useForm<{ image: string; alt: string; link: string }>();
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    const [updateSlider, { isLoading, error }] = useUpdateSliderMutation();

    useEffect(() => {
        if (!open || !slide) {
            form.resetFields();
            setFileList([]);
            return;
        }
        form.setFieldsValue({
            image: slide.image,
            alt: slide.alt,
            link: slide.link ?? '',
        });
        if (slide.image) {
            setFileList([
                {
                    uid: 'init-1',
                    name: slide.image.split('/').pop() ?? 'slide.png',
                    status: 'done',
                    url: toAbs(slide.image),
                },
            ]);
        }
    }, [open, slide, form]);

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

    const onFinish = async (values: {
        image: string;
        alt: string;
        link?: string;
    }) => {
        if (!slide) return;
        try {
            await updateSlider({ id: slide.id, data: values }).unwrap();
            message.success('Слайд обновлён');
            close();
        } catch (e: any) {
            message.error(
                e?.data?.message || e?.message || 'Не удалось обновить слайд',
            );
        }
    };

    const modalProps: ModalProps = {
        title: slide
            ? `Редактировать слайд #${slide.id}`
            : 'Редактировать слайд',
        open,
        onCancel: close,
        onOk: form.submit,
        okText: 'Сохранить',
        cancelText: 'Отмена',
        confirmLoading: isLoading,
        width: isMobile ? '100%' : 520,
        centered: true,
        destroyOnClose: true,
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
                    rules={[
                        { required: true, message: 'Загрузите изображение' },
                    ]}
                >
                    <Input type='hidden' />
                </Form.Item>

                <Form.Item
                    label='Изображение'
                    required
                    rules={[
                        {
                            validator: async () =>
                                !form.getFieldValue('image')
                                    ? Promise.reject(
                                          new Error('Загрузите изображение'),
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
                    name='alt'
                    label='ALT (описание изображения)'
                    rules={[
                        { required: true, message: 'Укажите alt' },
                        { min: 2, message: 'Минимум 2 символа' },
                    ]}
                >
                    <Input />
                </Form.Item>

                <Form.Item
                    name='link'
                    label='Ссылка (необязательно)'
                    tooltip='Абсолютный URL (https://...) или относительный путь (/catalog)'
                    rules={[
                        {
                            validator: async (_, value?: string) => {
                                if (!value) return Promise.resolve();
                                if (/^https?:\/\//i.test(value))
                                    return Promise.resolve();
                                if (value.startsWith('/'))
                                    return Promise.resolve();
                                return Promise.reject(
                                    new Error('Введите https://… или /route'),
                                );
                            },
                        },
                    ]}
                >
                    <Input placeholder='https://... или /...' />
                </Form.Item>
            </Form>
        </Modal>
    );
};

// ──────────────────────────────────────────────────────────────────────────────
// Удаление
// ──────────────────────────────────────────────────────────────────────────────
type DestroyProps = ModalType & { slide: SliderModel | null };

const DestroySlide: React.FC<DestroyProps> = ({ open, close, slide }) => {
    const [remove, { isLoading }] = useDeleteSliderMutation();

    const onOk = () => {
        if (!slide) return;
        remove(slide.id)
            .unwrap()
            .then(() => {
                message.success(`Слайд #${slide.id} удалён`);
                close();
            })
            .catch((err: any) => {
                message.error(
                    err?.data?.message || err?.message || 'Ошибка при удалении',
                );
            });
    };

    const modalProps: ModalProps = {
        title: 'Удалить слайд',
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
                Вы уверены, что хотите удалить слайд <b>#{slide?.id}</b>
                {slide?.alt ? <> (&laquo;{slide.alt}&raquo;)</> : null}?
            </p>
        </Modal>
    );
};
