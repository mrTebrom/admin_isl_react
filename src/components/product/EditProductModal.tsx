// src/components/product/EditProductModal.tsx
import { useEffect, useState } from 'react';
import {
    Modal,
    Form,
    Input,
    Upload,
    Button,
    Alert,
    Select,
    InputNumber,
    message,
} from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import type { UploadFile } from 'antd';
import { useUpdateProductMutation } from '../../service/product.service';
import { useGetAllCategoriesQuery } from '../../service/category.service';
import type { ModalType } from '../../types/modal.type';
import type { ProductModel } from '../../types/product.type';
import { BASEURL } from '../../var/image';

const currency = new Intl.NumberFormat('ru-KZ', {
    style: 'currency',
    currency: 'KZT',
});

type Props = ModalType & { product: ProductModel | null };

const normalizeToRelative = (url: string): string =>
    url.startsWith(BASEURL) ? url.slice(BASEURL.length) : url;

const extractUrls = (list: UploadFile[]): string[] =>
    (
        list
            .map((f) => (f.response as any)?.url ?? f.url)
            .filter(Boolean) as string[]
    ).map(normalizeToRelative);

const EditProductModal: React.FC<Props> = ({ open, close, product }) => {
    const [form] = Form.useForm();
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    const [updateProduct, { isLoading, error }] = useUpdateProductMutation();
    const {
        data: categories,
        isLoading: catsLoading,
        error: catsError,
    } = useGetAllCategoriesQuery();

    // Префилл
    useEffect(() => {
        if (!open || !product) {
            form.resetFields();
            setFileList([]);
            return;
        }
        form.setFieldsValue({
            title: product.title,
            description: product.description,
            categoryId: product.categoryId,
            price: Number(product.price),
            images: product.images ?? [],
        });

        const initialFiles: UploadFile[] = (product.images ?? []).map(
            (rel, idx) => ({
                uid: `init-${idx}`,
                name: rel.split('/').pop() ?? `image-${idx + 1}`,
                status: 'done',
                url: `${BASEURL}${rel}`,
            }),
        );
        setFileList(initialFiles);
    }, [open, product]);

    const getErrorMessage = (err: any) =>
        err
            ? typeof err === 'string'
                ? err
                : err?.data?.message || err?.message || 'Ошибка'
            : null;

    const errMsg = getErrorMessage(error) || getErrorMessage(catsError);

    const beforeUpload = (file: File) => {
        const ok =
            file.type.startsWith('image/') && file.size / 1024 / 1024 < 10;
        if (!file.type.startsWith('image/'))
            message.error('Можно загружать только изображения');
        if (!(file.size / 1024 / 1024 < 10))
            message.error('Размер файла не должен превышать 10MB');
        return ok;
    };

    const onUploadChange = ({
        file,
        fileList,
    }: {
        file: UploadFile;
        fileList: UploadFile[];
    }) => {
        setFileList(fileList);
        form.setFieldsValue({ images: extractUrls(fileList) });
        if (file.status === 'done')
            message.success(`${file.name} загружен успешно`);
        else if (file.status === 'error')
            message.error(`${file.name} загрузка не удалась`);
    };

    const onRemoveUpload = (file: UploadFile) => {
        const next = fileList.filter((f) => f.uid !== file.uid);
        setFileList(next);
        form.setFieldsValue({ images: extractUrls(next) });
        return true;
    };

    const handleOk = async () => {
        try {
            if (!product) return;
            if (fileList.some((f) => f.status === 'uploading')) {
                message.warning('Дождитесь окончания загрузки изображений');
                return;
            }
            const values = await form.validateFields();

            await updateProduct({
                id: product.id,
                data: {
                    title: values.title,
                    description: values.description,
                    categoryId: Number(values.categoryId),
                    price: Number(values.price),
                    images: (values.images as string[]) ?? [],
                } as any,
            }).unwrap();

            message.success('Товар обновлён');
            close();
        } catch {
            /* ошибки уже показаны */
        }
    };

    return (
        <Modal
            title={
                product
                    ? `Редактирование: ${product.title}`
                    : 'Редактировать продукт'
            }
            open={open}
            onCancel={close}
            onOk={handleOk}
            okButtonProps={{ loading: isLoading }}
            destroyOnClose
        >
            {errMsg ? (
                <Alert
                    type='error'
                    showIcon
                    message={errMsg}
                    style={{ marginBottom: 12 }}
                />
            ) : null}

            <Form form={form} layout='vertical'>
                <Form.Item
                    label='Название'
                    name='title'
                    rules={[
                        { required: true, message: 'Введите название' },
                        { min: 2 },
                    ]}
                >
                    <Input />
                </Form.Item>

                <Form.Item name='images' hidden>
                    <Input type='hidden' />
                </Form.Item>

                <Form.Item
                    label='Картинки товара'
                    required
                    rules={[
                        {
                            validator: async () => {
                                const imgs = form.getFieldValue('images') as
                                    | string[]
                                    | undefined;
                                if (!imgs || imgs.length === 0)
                                    throw new Error(
                                        'Загрузите хотя бы одну картинку товара',
                                    );
                            },
                        },
                    ]}
                >
                    <Upload
                        action='/api/uploads'
                        name='pictures'
                        listType='picture'
                        multiple
                        maxCount={10}
                        accept='image/*'
                        fileList={fileList}
                        onChange={onUploadChange}
                        onRemove={onRemoveUpload}
                        beforeUpload={beforeUpload}
                    >
                        <Button icon={<UploadOutlined />}>
                            Загрузить изображения
                        </Button>
                    </Upload>
                </Form.Item>

                <Form.Item label='Описание' name='description'>
                    <Input.TextArea autoSize={{ minRows: 3 }} />
                </Form.Item>

                <Form.Item
                    label='Категория'
                    name='categoryId'
                    rules={[{ required: true, message: 'Выберите категорию' }]}
                >
                    <Select
                        loading={catsLoading}
                        placeholder='Категория'
                        options={(categories ?? []).map((c) => ({
                            label: c.name,
                            value: c.id,
                        }))}
                    />
                </Form.Item>

                <Form.Item
                    label='Цена'
                    name='price'
                    rules={[
                        { required: true, message: 'Укажите цену' },
                        {
                            validator: (_, v) =>
                                v === null || v === undefined || Number(v) < 0
                                    ? Promise.reject(
                                          new Error(
                                              'Цена не может быть отрицательной',
                                          ),
                                      )
                                    : Promise.resolve(),
                        },
                    ]}
                >
                    <InputNumber<number>
                        min={0}
                        style={{ width: '100%' }}
                        formatter={(val) =>
                            val == null
                                ? ''
                                : currency
                                      .format(Number(val))
                                      .replace(/\s/g, ' ')
                        }
                        parser={(val) => {
                            if (!val) return 0;
                            const n = Number(
                                val.replace(/[^\d.,-]/g, '').replace(',', '.'),
                            );
                            return Number.isNaN(n) ? 0 : n;
                        }}
                        placeholder='0'
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default EditProductModal;
