import { useEffect, useMemo } from 'react';
import {
    Alert,
    Form,
    Input,
    InputNumber,
    Select,
    Space,
    Switch,
    Tag,
    Typography,
} from 'antd';
import type { FormInstance } from 'antd';
import {
    useGetCategoryAttributesQuery,
    type AttributeModel,
} from '../../service/attribute.service';

const { Text } = Typography;

export type ProductAttributeInput = {
    attributeId: number;
    valueBoolean?: boolean;
    valueString?: string;
    valueNumber?: number;
};

type Props = {
    form: FormInstance;
    categoryId?: number;
    initialValues?: ProductAttributeInput[];
};

const typeColor = (t: AttributeModel['type']) =>
    t === 'BOOLEAN' ? 'green' : t === 'STRING' ? 'blue' : 'orange';

export default function ProductAttributesForm({
    form,
    categoryId,
    initialValues,
}: Props) {
    const { data: rows = [], isFetching } = useGetCategoryAttributesQuery(
        categoryId!,
        { skip: !categoryId },
    );

    useEffect(() => {
        form.setFieldsValue({ attrs: undefined });
    }, [categoryId]);

    useEffect(() => {
        if (!initialValues?.length) return;
        const attrsObj: any = {};
        for (const v of initialValues) {
            attrsObj[v.attributeId] = {
                valueBoolean: v.valueBoolean,
                valueString: v.valueString,
                valueNumber: v.valueNumber,
            };
        }
        form.setFieldsValue({ attrs: attrsObj });
    }, [initialValues]);

    const list = useMemo(
        () => [...rows].sort((a, b) => a.sortOrder - b.sortOrder),
        [rows],
    );

    if (!categoryId)
        return <Alert type='info' message='Выберите категорию у товара' />;

    return (
        <Space direction='vertical' style={{ display: 'flex' }}>
            {isFetching && <Text type='secondary'>Загрузка атрибутов…</Text>}
            {!isFetching && !list.length && (
                <Alert type='info' message='В категории нет атрибутов' />
            )}

            {list.map((r) => {
                const a = r.attribute;
                const label = (
                    <Space size={8}>
                        <Text>{a.name}</Text>
                        <Tag color={typeColor(a.type)}>{a.type}</Tag>
                        {a.unit && a.type === 'NUMBER' ? (
                            <Tag>{a.unit}</Tag>
                        ) : null}
                        {r.isRequired ? (
                            <Tag color='red'>Обязательный</Tag>
                        ) : null}
                        {r.isFilterable ? <Tag color='blue'>Фильтр</Tag> : null}
                    </Space>
                );

                if (a.type === 'BOOLEAN') {
                    return (
                        <Form.Item
                            key={a.id}
                            label={label}
                            name={['attrs', a.id, 'valueBoolean']}
                            valuePropName='checked'
                            rules={
                                r.isRequired
                                    ? [
                                          {
                                              required: true,
                                              message: 'Обязательное поле',
                                          },
                                      ]
                                    : undefined
                            }
                        >
                            <Switch />
                        </Form.Item>
                    );
                }

                if (a.type === 'STRING') {
                    const opts = a.stringOptions?.length
                        ? a.stringOptions
                        : null;
                    return (
                        <Form.Item
                            key={a.id}
                            label={label}
                            name={['attrs', a.id, 'valueString']}
                            rules={
                                r.isRequired
                                    ? [
                                          {
                                              required: true,
                                              message: 'Обязательное поле',
                                          },
                                      ]
                                    : undefined
                            }
                        >
                            {opts ? (
                                <Select
                                    placeholder='Выберите значение'
                                    options={opts.map((o) => ({
                                        label: o,
                                        value: o,
                                    }))}
                                    allowClear={!r.isRequired}
                                />
                            ) : (
                                <Input placeholder='Введите значение' />
                            )}
                        </Form.Item>
                    );
                }

                return (
                    <Form.Item
                        key={a.id}
                        label={label}
                        name={['attrs', a.id, 'valueNumber']}
                        rules={
                            r.isRequired
                                ? [
                                      {
                                          required: true,
                                          message: 'Обязательное поле',
                                      },
                                  ]
                                : undefined
                        }
                        getValueFromEvent={(v) =>
                            v === null || v === undefined ? undefined : v
                        }
                    >
                        <InputNumber
                            style={{ width: '100%' }}
                            min={a.minNumber ?? undefined}
                            max={a.maxNumber ?? undefined}
                            step={a.stepNumber ?? undefined}
                            placeholder={a.unit ? `0 (${a.unit})` : '0'}
                        />
                    </Form.Item>
                );
            })}
        </Space>
    );
}
