// src/components/category/DeleteCategoryModal.tsx
import { Modal, type ModalProps } from 'antd';
import { useDeleteCategoryMutation } from '../../service/category.service';
import { useMessage } from '../../hooks/useMessage';
import type { CategoryModel } from '../../types/category.type';

type Props = {
    open: boolean;
    onClose: () => void;
    category: CategoryModel | null;
};

export default function DeleteCategoryModal({
    open,
    onClose,
    category,
}: Props) {
    const message = useMessage();
    const [remove, { isLoading }] = useDeleteCategoryMutation();

    const handleDelete = () => {
        if (!category) return;
        remove(category.id)
            .unwrap()
            .then(() => {
                message.open({
                    type: 'success',
                    content: `Категория "${category.name}" удалена`,
                });
                onClose();
            })
            .catch((err) =>
                message.error(`Ошибка при удалении: ${err.message}`),
            );
    };

    const props: ModalProps = {
        title: 'Удалить категорию',
        open,
        onCancel: onClose,
        onOk: handleDelete,
        okText: 'Удалить',
        cancelText: 'Отмена',
        confirmLoading: isLoading,
        destroyOnClose: true,
    };

    return (
        <Modal {...props}>
            <p>
                Вы уверены, что хотите удалить категорию <b>{category?.name}</b>
                ?
            </p>
        </Modal>
    );
}
