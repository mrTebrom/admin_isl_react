import { useMemo, useState } from 'react';
import {
    Modal,
    Table,
    Switch,
    InputNumber,
    Button,
    Select,
    Space,
    Tag,
    Typography,
    Divider,
    Empty,
    message,
    Form,
    Input,
    Row,
    Col,
    type ModalProps,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
    useGetCategoryAttributesQuery,
    useBindCategoryAttributeMutation,
    useUpdateCategoryAttributeMutation,
    useUnbindCategoryAttributeMutation,
    useCreateAttributeMutation,
    type AttributeModel,
    type CategoryAttributeRow,
    type AttributeType,
} from '../../service/attribute.service';

const { Text, Title } = Typography;

type Props = { open: boolean; close: () => void; categoryId: number };

type CreateAttrFormValues = {
    // поля атрибута (используются в режиме создания; в режиме редактирования выводим disabled)
    name: string;
    code: string;
    type: AttributeType;
    unit?: string;
    stringOptions?: string[];
    minNumber?: number;
    maxNumber?: number;
    stepNumber?: number;
    // поля привязки к категории (и для create, и для edit)
    isFilterable: boolean;
    isRequired: boolean;
    sortOrder: number;
};

const slugify = (s: string) =>
    s
        .toLowerCase()
        .trim()
        .replace(/[\s]+/g, '_')
        .replace(/[^\w_]/g, '')
        .replace(/_+/g, '_');

export default function CategoryAttributesModal({
    open,
    close,
    categoryId,
}: Props) {
    const {
        data: rows = [],
        isFetching,
        refetch,
    } = useGetCategoryAttributesQuery(categoryId, { skip: !open });

    const [createAttr] = useCreateAttributeMutation();
    const [bindAttr] = useBindCategoryAttributeMutation();
    const [updateBind] = useUpdateCategoryAttributeMutation();
    const [unbind] = useUnbindCategoryAttributeMutation();

    // режим формы: создание или редактирование привязки
    const [mode, setMode] = useState<'create' | 'edit'>('create');
    const [selected, setSelected] = useState<CategoryAttributeRow | null>(null);

    const [form] = Form.useForm<CreateAttrFormValues>();
    const [codeTouched, setCodeTouched] = useState(false);

    const maxSort = useMemo(
        () => rows.reduce((m, r) => Math.max(m, r.sortOrder ?? 0), 0),
        [rows],
    );

    // Инициализация формы для режима "создать"
    const setCreateDefaults = () => {
        setMode('create');
        setSelected(null);
        setCodeTouched(false);
        form.setFieldsValue({
            name: '',
            code: '',
            type: 'STRING',
            unit: undefined,
            stringOptions: [],
            minNumber: undefined,
            maxNumber: undefined,
            stepNumber: undefined,
            isFilterable: true,
            isRequired: false,
            sortOrder: maxSort + 10,
        });
    };

    // Инициализация формы для режима "редактировать" по строке таблицы
    const setEditFromRow = (row: CategoryAttributeRow) => {
        setMode('edit');
        setSelected(row);
        setCodeTouched(true); // чтобы авто-генерация кода из name не работала в edit
        const a = row.attribute;
        form.setFieldsValue({
            name: a.name,
            code: a.code,
            type: a.type,
            unit: a.unit ?? undefined,
            stringOptions: a.stringOptions ?? [],
            minNumber: a.minNumber ?? undefined,
            maxNumber: a.maxNumber ?? undefined,
            stepNumber: a.stepNumber ?? undefined,
            isFilterable: row.isFilterable,
            isRequired: row.isRequired,
            sortOrder: row.sortOrder,
        });
    };

    // авто-код из имени (только в режиме создания)
    const handleValuesChange = (changed: Partial<CreateAttrFormValues>) => {
        if (typeof changed.code === 'string') setCodeTouched(true);
        if (
            mode === 'create' &&
            typeof changed.name === 'string' &&
            !codeTouched
        ) {
            form.setFieldsValue({ code: slugify(changed.name) });
        }
    };

    // Таблица (справа)
    const typeColor = (t: AttributeModel['type']) =>
        t === 'BOOLEAN' ? 'green' : t === 'STRING' ? 'blue' : 'orange';

    const columns: ColumnsType<CategoryAttributeRow> = [
        {
            title: 'Атрибут',
            render: (_, r) => (
                <Space direction='vertical' size={0}>
                    <Text strong>{r.attribute.name}</Text>
                    <Text type='secondary'>{r.attribute.code}</Text>
                </Space>
            ),
        },
        {
            title: 'Тип',
            width: 110,
            render: (_, r) => (
                <Tag color={typeColor(r.attribute.type)}>
                    {r.attribute.type}
                </Tag>
            ),
        },
        {
            title: 'Порядок',
            dataIndex: 'sortOrder',
            width: 120,
            align: 'center',
            render: (v: number) => <Text>{v}</Text>,
        },
    ];

    // Сабмит формы (Create / Edit)
    const onFinish = async (values: CreateAttrFormValues) => {
        try {
            if (mode === 'create') {
                // 1) создаём атрибут
                const attr = await createAttr({
                    code: values.code,
                    name: values.name,
                    type: values.type,
                    unit: values.unit ?? null,
                    stringOptions: values.stringOptions ?? [],
                    minNumber: values.minNumber ?? null,
                    maxNumber: values.maxNumber ?? null,
                    stepNumber: values.stepNumber ?? null,
                }).unwrap();

                // 2) привязываем к категории
                await bindAttr({
                    categoryId,
                    attributeId: attr.id,
                    isFilterable: values.isFilterable,
                    isRequired: values.isRequired,
                    sortOrder: values.sortOrder ?? maxSort + 10,
                }).unwrap();

                message.success('Атрибут создан и привязан');
                await refetch();
                setCreateDefaults();
            } else if (mode === 'edit' && selected) {
                // правим только привязку (флаги/порядок)
                await updateBind({
                    categoryId,
                    attributeId: selected.attributeId,
                    isFilterable: values.isFilterable,
                    isRequired: values.isRequired,
                    sortOrder: values.sortOrder ?? 0,
                }).unwrap();

                message.success('Привязка обновлена');
                await refetch();

                // обновим выбранную строку
                const updated = rows.find(
                    (r) => r.attributeId === selected.attributeId,
                );
                if (updated) setEditFromRow(updated);
            }
        } catch (e: any) {
            const msg = e?.data?.message || e?.error || 'Ошибка операции';
            message.error(msg);
        }
    };

    // Удалить привязку (в режиме редактирования)
    const handleUnbind = async () => {
        if (!selected) return;
        try {
            await unbind({
                categoryId,
                attributeId: selected.attributeId,
            }).unwrap();
            message.success('Отвязано');
            await refetch();
            setCreateDefaults();
        } catch (e: any) {
            const msg = e?.data?.message || e?.error || 'Не удалось отвязать';
            message.error(msg);
        }
    };

    // при открытии модалки — по умолчанию режим "создать"
    const modalProps: ModalProps = {
        title: 'Атрибуты категории',
        open,
        onCancel: () => {
            setCreateDefaults();
            close();
        },
        footer: null,
        width: 1100,
        destroyOnClose: true,
    };

    // если модалка только открылась — заполним дефолты
    if (open && mode === 'create' && !form.getFieldValue('type')) {
        setCreateDefaults();
    }

    return (
        <Modal {...modalProps}>
            <Row gutter={16} wrap>
                {/* LEFT: форма */}
                <Col xs={24} md={10}>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                        }}
                    >
                        <Title level={5} style={{ margin: 0 }}>
                            {mode === 'create'
                                ? 'Создать атрибут'
                                : 'Изменить привязку'}
                        </Title>
                        {mode === 'edit' && (
                            <Tag color='processing'>
                                {selected?.attribute.name} (
                                {selected?.attribute.code})
                            </Tag>
                        )}
                    </div>

                    <Divider style={{ margin: '12px 0' }} />

                    <Form<CreateAttrFormValues>
                        form={form}
                        layout='vertical'
                        onValuesChange={handleValuesChange}
                        onFinish={onFinish}
                    >
                        {/* Блок полей атрибута */}
                        <Space
                            style={{
                                display: 'flex',
                                gap: 12,
                                flexWrap: 'wrap',
                            }}
                            align='start'
                        >
                            <Form.Item
                                label='Название'
                                name='name'
                                rules={[
                                    {
                                        required: true,
                                        message: 'Введите название',
                                    },
                                ]}
                                style={{ flex: '1 1 280px', minWidth: 260 }}
                            >
                                <Input
                                    placeholder='Например: Цвет'
                                    disabled={mode === 'edit'}
                                />
                            </Form.Item>

                            <Form.Item
                                label='Код'
                                name='code'
                                rules={[
                                    {
                                        required: true,
                                        message:
                                            'Введите код (латиница/цифры/_)',
                                    },
                                    {
                                        pattern: /^[a-z0-9_]+$/i,
                                        message:
                                            'Разрешены буквы/цифры/подчёркивание',
                                    },
                                ]}
                                style={{ width: 220 }}
                            >
                                <Input
                                    placeholder='например: color'
                                    disabled={mode === 'edit'}
                                    onChange={() => setCodeTouched(true)}
                                />
                            </Form.Item>

                            <Form.Item
                                label='Тип'
                                name='type'
                                rules={[{ required: true }]}
                                style={{ width: 180 }}
                            >
                                <Select
                                    disabled={mode === 'edit'}
                                    options={[
                                        { value: 'STRING', label: 'STRING' },
                                        { value: 'BOOLEAN', label: 'BOOLEAN' },
                                        { value: 'NUMBER', label: 'NUMBER' },
                                    ]}
                                />
                            </Form.Item>
                        </Space>

                        {/* Динамический блок по типу атрибута (виден в create, в edit — disabled view) */}
                        <Form.Item noStyle shouldUpdate>
                            {() => {
                                const t = form.getFieldValue('type') as
                                    | AttributeType
                                    | undefined;
                                if (t === 'STRING') {
                                    return (
                                        <Form.Item
                                            label='Опции (значения)'
                                            name='stringOptions'
                                            tooltip='Можно оставлять пустым — любые строки'
                                        >
                                            <Select
                                                mode='tags'
                                                placeholder='Например: black, white, red'
                                                disabled={mode === 'edit'}
                                            />
                                        </Form.Item>
                                    );
                                }
                                if (t === 'NUMBER') {
                                    return (
                                        <Space
                                            style={{
                                                display: 'flex',
                                                gap: 12,
                                                flexWrap: 'wrap',
                                            }}
                                            align='start'
                                        >
                                            <Form.Item
                                                label='Ед. изм.'
                                                name='unit'
                                                style={{ width: 140 }}
                                            >
                                                <Input
                                                    placeholder='г / мм'
                                                    disabled={mode === 'edit'}
                                                />
                                            </Form.Item>
                                            <Form.Item
                                                label='Мин'
                                                name='minNumber'
                                                style={{ width: 120 }}
                                            >
                                                <InputNumber
                                                    disabled={mode === 'edit'}
                                                />
                                            </Form.Item>
                                            <Form.Item
                                                label='Макс'
                                                name='maxNumber'
                                                style={{ width: 120 }}
                                            >
                                                <InputNumber
                                                    disabled={mode === 'edit'}
                                                />
                                            </Form.Item>
                                            <Form.Item
                                                label='Шаг'
                                                name='stepNumber'
                                                style={{ width: 120 }}
                                            >
                                                <InputNumber
                                                    disabled={mode === 'edit'}
                                                />
                                            </Form.Item>
                                        </Space>
                                    );
                                }
                                return null; // BOOLEAN — без доп. полей
                            }}
                        </Form.Item>

                        <Divider style={{ margin: '12px 0' }} />

                        {/* Поля привязки (доступны и в create, и в edit) */}
                        <Space
                            style={{
                                display: 'flex',
                                gap: 12,
                                flexWrap: 'wrap',
                            }}
                            align='start'
                        >
                            <Form.Item
                                label='Фильтр'
                                name='isFilterable'
                                valuePropName='checked'
                                style={{ width: 140 }}
                            >
                                <Switch />
                            </Form.Item>
                            <Form.Item
                                label='Обязательный'
                                name='isRequired'
                                valuePropName='checked'
                                style={{ width: 160 }}
                            >
                                <Switch />
                            </Form.Item>
                            <Form.Item
                                label='Порядок'
                                name='sortOrder'
                                style={{ width: 140 }}
                            >
                                <InputNumber min={0} />
                            </Form.Item>
                        </Space>

                        <Space
                            style={{
                                justifyContent: 'space-between',
                                width: '100%',
                            }}
                        >
                            <Space>
                                <Button
                                    onClick={setCreateDefaults}
                                    variant='outlined'
                                >
                                    Новый атрибут
                                </Button>
                                {mode === 'edit' && (
                                    <Button
                                        danger
                                        onClick={handleUnbind}
                                        variant='solid'
                                        color='danger'
                                    >
                                        Удалить привязку
                                    </Button>
                                )}
                            </Space>

                            <Button
                                type='primary'
                                htmlType='submit'
                                variant='solid'
                                color={mode === 'create' ? 'cyan' : 'primary'}
                            >
                                {mode === 'create'
                                    ? 'Создать и привязать'
                                    : 'Сохранить изменения'}
                            </Button>
                        </Space>
                    </Form>
                </Col>

                {/* RIGHT: таблица */}
                <Col xs={24} md={14}>
                    <Title level={5} style={{ marginTop: 0 }}>
                        Привязанные атрибуты
                    </Title>
                    <Divider style={{ margin: '12px 0' }} />

                    <Table<CategoryAttributeRow>
                        rowKey={(r) => `${r.categoryId}-${r.attributeId}`}
                        size='middle'
                        loading={isFetching}
                        dataSource={[...rows].sort(
                            (a, b) => a.sortOrder - b.sortOrder,
                        )}
                        columns={columns}
                        pagination={false}
                        locale={{
                            emptyText: (
                                <Empty description='Пока нет привязанных атрибутов' />
                            ),
                        }}
                        onRow={(record) => ({
                            onClick: () => setEditFromRow(record),
                            style:
                                selected?.attributeId === record.attributeId
                                    ? {
                                          background:
                                              'var(--ant-color-fill-secondary)',
                                      }
                                    : undefined,
                        })}
                    />
                </Col>
            </Row>
        </Modal>
    );
}
