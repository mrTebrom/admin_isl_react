import { Form, Input, InputNumber, Switch, Select } from 'antd';
import type { AttributeType } from '../../service/product.service';

type Attr = {
    code: string;
    title: string;
    type: AttributeType;
    options?: string[]; // если есть — рендерим Select
    required?: boolean; // опционально — для обязательных полей
};

export default function AttributesForm({ attributes }: { attributes: Attr[] }) {
    return (
        <>
            {attributes.map((a) => {
                const nameBase: (string | number)[] = ['attrs', a.code];

                if (a.type === 'BOOLEAN') {
                    return (
                        <Form.Item
                            key={a.code}
                            label={a.title}
                            name={[...nameBase, 'valueBoolean']}
                            valuePropName='checked'
                            rules={
                                a.required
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

                if (a.type === 'NUMBER') {
                    return (
                        <Form.Item
                            key={a.code}
                            label={a.title}
                            name={[...nameBase, 'valueNumber']}
                            rules={[
                                ...(a.required
                                    ? [
                                          {
                                              required: true,
                                              message: 'Обязательное поле',
                                          },
                                      ]
                                    : []),
                                {
                                    type: 'number',
                                    transform: (v) =>
                                        v === '' ? undefined : Number(v),
                                },
                            ]}
                        >
                            <InputNumber style={{ width: '100%' }} />
                        </Form.Item>
                    );
                }

                // STRING
                if (a.options && a.options.length > 0) {
                    // Справочник → Select
                    return (
                        <Form.Item
                            key={a.code}
                            label={a.title}
                            name={[...nameBase, 'valueString']}
                            rules={
                                a.required
                                    ? [
                                          {
                                              required: true,
                                              message: 'Выберите значение',
                                          },
                                      ]
                                    : undefined
                            }
                        >
                            <Select
                                showSearch
                                allowClear
                                optionFilterProp='label'
                                options={a.options.map((opt) => ({
                                    label: opt,
                                    value: opt,
                                }))}
                            />
                        </Form.Item>
                    );
                }

                // Свободный ввод
                return (
                    <Form.Item
                        key={a.code}
                        label={a.title}
                        name={[...nameBase, 'valueString']}
                        rules={
                            a.required
                                ? [
                                      {
                                          required: true,
                                          message: 'Обязательное поле',
                                      },
                                  ]
                                : undefined
                        }
                    >
                        <Input />
                    </Form.Item>
                );
            })}
        </>
    );
}
