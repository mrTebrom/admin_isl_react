// src/components/category/UpdateCategoryModal.tsx
import { useEffect, useState } from 'react';
import {
    Modal,
    Form,
    Input,
    Upload,
    Button,
    Alert,
    type ModalProps,
} from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import type { UploadFile } from 'antd';
import { useUpdateCategoryMutation } from '../../service/category.service';
import { isFetchBaseQueryError } from '../../store/isFetchBaseQueryError';
import { useMessage } from '../../hooks/useMessage';
import type { CategoryModel } from '../../types/category.type';
import { BASEURL } from '../../var/image';

type Props = {
    open: boolean;
    onClose: () => void;
    category: CategoryModel | null;
};

export default function UpdateCategoryModal({
    open,
    onClose,
    category,
}: Props) {
    const message = useMessage();
    const [update, { isError, isLoading, error }] = useUpdateCategoryMutation();
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    const [form] = Form.useForm();

    const getErrorMessage = () =>
        isFetchBaseQueryError(error)
            ? (error.data as { message?: string })?.message ||
              'Неизвестная ошибка'
            : 'Неизвестная ошибка';

    useEffect(() => {
        if (category) {
            form.setFieldsValue({ name: category.name, image: category.icon });
            setFileList(
                category.icon
                    ? [
                          {
                              uid: '-1',
                              name: 'image.png',
                              status: 'done',
                              url: BASEURL + category.icon,
                          },
                      ]
                    : [],
            );
        }
    }, [category]);

    const handleUploadChange = ({
        file,
        fileList,
    }: {
        file: UploadFile;
        fileList: UploadFile[];
    }) => {
        setFileList(fileList.slice(-1));
        if (file.status === 'done') {
            message.success(`${file.name} загружен успешно`);
            const fileUrl = (file.response as { url?: string })?.url;
            if (fileUrl) form.setFieldsValue({ image: fileUrl });
        } else if (file.status === 'error') {
            message.error(`${file.name} загрузка не удалась`);
        }
    };

    const handleSubmit = (values: { name: string; image: string }) => {
        if (!category) return;
        update({
            id: category.id,
            data: { name: values.name, icon: values.image },
        })
            .unwrap()
            .then(() => {
                message.success('Категория успешно обновлена');
                onClose();
                form.resetFields();
                setFileList([]);
            })
            .catch((err) =>
                message.error(
                    `Ошибка при обновлении категории: ${err.message}`,
                ),
            );
    };

    useEffect(() => {
        if (isError) message.error({ content: `Ошибка: ${getErrorMessage()}` });
    }, [isError, error]);

    const modalProps: ModalProps = {
        title: 'Редактировать категорию',
        open,
        onCancel: onClose,
        onOk: form.submit,
        okText: 'Сохранить',
        cancelText: 'Отмена',
        confirmLoading: isLoading,
        destroyOnClose: true,
    };

    return (
        <Modal {...modalProps}>
            {isError && (
                <Alert
                    message='Ошибка'
                    description={getErrorMessage()}
                    type='error'
                    showIcon
                />
            )}

            <Form layout='vertical' form={form} onFinish={handleSubmit}>
                <Form.Item
                    label='Название'
                    name='name'
                    rules={[
                        {
                            required: true,
                            message: 'Пожалуйста введите название категории',
                        },
                    ]}
                >
                    <Input placeholder='Введите название категории' />
                </Form.Item>

                <Form.Item
                    label='Изображение'
                    name='image'
                    rules={[
                        {
                            required: true,
                            message:
                                'Пожалуйста загрузите изображение категории',
                        },
                    ]}
                >
                    <Upload
                        action='/api/uploads'
                        listType='picture'
                        fileList={fileList}
                        onChange={handleUploadChange}
                        name='pictures'
                        maxCount={1}
                        accept='image/*'
                    >
                        <Button icon={<UploadOutlined />}>
                            Выбрать изображение
                        </Button>
                    </Upload>
                </Form.Item>
            </Form>
        </Modal>
    );
}
