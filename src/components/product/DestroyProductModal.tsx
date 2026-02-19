// src/components/product/DestroyProductModal.tsx
import { Modal, message } from 'antd';
import type { ModalType } from '../../types/modal.type';
import type { ProductModel } from '../../types/product.type';
import { useDeleteProductMutation } from '../../service/product.service';

type Props = ModalType & { product: ProductModel | null };

const DestroyProductModal: React.FC<Props> = ({ open, close, product }) => {
    const [remove, { isLoading }] = useDeleteProductMutation();

    const handleDelete = () => {
        if (!product) return;
        remove(product.id)
            .unwrap()
            .then(() => {
                message.success(`Товар "${product.title}" удалён`);
                close();
            })
            .catch((err: any) => {
                const msg =
                    err?.data?.message || err?.message || 'Ошибка при удалении';
                message.error(msg);
            });
    };

    return (
        <Modal
            title='Удалить товар'
            open={open}
            onCancel={close}
            onOk={handleDelete}
            okText='Удалить'
            cancelText='Отмена'
            confirmLoading={isLoading}
        >
            <p>
                Вы уверены, что хотите удалить товар <b>{product?.title}</b>?
            </p>
        </Modal>
    );
};

export default DestroyProductModal;
