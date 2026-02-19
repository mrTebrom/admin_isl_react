import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { ModalProps } from 'antd';

type Mode = 'create' | 'edit' | 'delete';

export function modalProps(mode: Mode, title: string): ModalProps {
    switch (mode) {
        case 'create':
            return {
                title,
                okText: 'Создать',
                okButtonProps: { icon: <PlusOutlined />, type: 'primary' },
                cancelText: 'Отмена',
                cancelButtonProps: { icon: <DeleteOutlined />, danger: true },
            };
        case 'edit':
            return {
                title,
                okText: 'Изменить',
                okButtonProps: { icon: <EditOutlined />, type: 'primary' },
                cancelText: 'Отмена',
                cancelButtonProps: { icon: <DeleteOutlined />, danger: true },
            };
        case 'delete':
            return {
                title,
                okText: 'Удалить',
                okButtonProps: { icon: <DeleteOutlined />, danger: true },
                cancelText: 'Отмена',
            };
    }
}
