import { useEffect, useMemo } from 'react';
import { Modal, Form, Alert, Space, message, Spin, Button } from 'antd';
import { skipToken } from '@reduxjs/toolkit/query';
import {
    useGetProductQuery,
    useGetProductAttributesQuery,
    useSetProductAttributesMutation,
    type AttributeType,
} from '../../service/product.service';
import { useGetCategoryAttributesQuery } from '../../service/attribute.service';
import AttributesForm from './ProductAttributesForm';

export type ProductAttributesModalProps = {
    open: boolean;
    close: () => void;
    productId: number | null;
};

// ─ helpers ─
type NormalizedAttr = {
    code: string;
    title: string;
    type: AttributeType;
    options?: string[]; // NEW: список допустимых значений
    required?: boolean; // опционально — если есть флаг isRequired
};

type FormAttrValue = {
    valueBoolean?: boolean;
    valueString?: string;
    valueNumber?: number;
};
type FormShape = { attrs?: Record<string, FormAttrValue> };

function asAttrType(raw: any): AttributeType {
    const t = String(raw ?? '').toUpperCase();
    if (t === 'BOOLEAN' || t === 'BOOL') return 'BOOLEAN';
    if (['NUMBER', 'NUM', 'INT', 'FLOAT', 'DECIMAL'].includes(t))
        return 'NUMBER';
    return 'STRING';
}

function normalizeCategoryAttrs(rows: any[] | undefined): NormalizedAttr[] {
    if (!rows) return [];
    return rows
        .map((r) => {
            const a = r?.attribute ?? r;
            const code = a?.code ?? r?.code;
            const name = a?.name ?? r?.name ?? code ?? '';
            const type = asAttrType(a?.type ?? r?.type);
            const options: string[] | undefined =
                a?.stringOptions ?? r?.stringOptions ?? undefined;
            const required: boolean | undefined =
                r?.isRequired ?? a?.isRequired ?? undefined;
            return code
                ? {
                      code: String(code),
                      title: String(name),
                      type,
                      options,
                      required,
                  }
                : null;
        })
        .filter(Boolean) as NormalizedAttr[];
}

function normalizeProductValues(
    rows: any[] | undefined,
): Record<string, FormAttrValue> {
    const byCode: Record<string, FormAttrValue> = {};
    for (const r of rows ?? []) {
        const code = r?.code ?? r?.attribute?.code;
        if (!code) continue;
        byCode[String(code)] = {
            valueBoolean: r?.boolValue ?? undefined,
            valueString: r?.stringValue ?? undefined,
            valueNumber:
                typeof r?.numberValue === 'number'
                    ? r.numberValue
                    : Number.isFinite(Number(r?.value))
                    ? Number(r.value)
                    : undefined,
        };
    }
    return byCode;
}

// ─ component ─
export function ProductAttributesModal({
    open,
    close,
    productId,
}: ProductAttributesModalProps) {
    const [form] = Form.useForm<FormShape>();

    const { data: product, isLoading: productLoading } = useGetProductQuery(
        productId ?? skipToken,
    );
    const categoryId = product?.categoryId;

    const {
        data: categoryData,
        isLoading: catLoading,
        isError: catError,
        error: catErr,
    } = useGetCategoryAttributesQuery(categoryId ?? skipToken);

    const {
        data: productAttrData,
        isLoading: prodLoading,
        isError: prodError,
        error: prodErr,
    } = useGetProductAttributesQuery(productId ?? skipToken);

    const [setAttrs, { isLoading: saving }] = useSetProductAttributesMutation();

    const categoryAttrs = useMemo(
        () => normalizeCategoryAttrs(categoryData as any[]),
        [categoryData],
    );

    const initialFormValues = useMemo(() => {
        const base: Record<string, FormAttrValue> = {};
        for (const a of categoryAttrs) base[a.code] = {};
        const fromProduct = normalizeProductValues(productAttrData as any[]);
        return { attrs: { ...base, ...fromProduct } };
    }, [categoryAttrs, productAttrData]);

    useEffect(() => {
        if (open && categoryAttrs.length > 0) {
            form.setFieldsValue(initialFormValues);
        }
    }, [open, initialFormValues, categoryAttrs, form]);

    const handleCancel = () => {
        form.resetFields();
        close();
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            const attrsObj = (values.attrs ?? {}) as Record<
                string,
                FormAttrValue
            >;

            const items = categoryAttrs
                .map((a) => {
                    const v = attrsObj[a.code] ?? {};
                    if (a.type === 'BOOLEAN') {
                        if (typeof v.valueBoolean === 'boolean')
                            return {
                                code: a.code,
                                type: 'BOOLEAN' as const,
                                value: v.valueBoolean,
                            };
                        return null;
                    }
                    if (a.type === 'NUMBER') {
                        if (typeof v.valueNumber === 'number')
                            return {
                                code: a.code,
                                type: 'NUMBER' as const,
                                value: v.valueNumber,
                            };
                        return null;
                    }
                    // STRING
                    if (
                        typeof v.valueString === 'string' &&
                        v.valueString !== ''
                    )
                        return {
                            code: a.code,
                            type: 'STRING' as const,
                            value: v.valueString,
                        };
                    return null;
                })
                .filter(Boolean) as Array<
                | { code: string; type: 'BOOLEAN'; value: boolean }
                | { code: string; type: 'STRING'; value: string }
                | { code: string; type: 'NUMBER'; value: number }
            >;

            await setAttrs({ productId: productId as number, items }).unwrap();
            message.success('Атрибуты сохранены');
            handleCancel();
        } catch (e: any) {
            if (e?.errorFields) message.error('Проверьте заполнение полей');
            else message.error(e?.message ?? 'Ошибка при сохранении');
        }
    };

    const loading = productLoading || catLoading || prodLoading;

    return (
        <Modal
            open={open}
            onCancel={handleCancel}
            title='Атрибуты товара'
            okText='Сохранить'
            onOk={handleOk}
            okButtonProps={{ loading: saving }}
            destroyOnClose
        >
            {loading ? (
                <div
                    style={{
                        display: 'grid',
                        placeItems: 'center',
                        minHeight: 160,
                    }}
                >
                    <Spin />
                </div>
            ) : catError || prodError ? (
                <Alert
                    type='error'
                    message='Не удалось загрузить данные'
                    description={
                        <Space direction='vertical'>
                            {catError && (
                                <span>
                                    {String(
                                        (catErr as any)?.message ?? 'Категория',
                                    )}
                                </span>
                            )}
                            {prodError && (
                                <span>
                                    {String(
                                        (prodErr as any)?.message ?? 'Товар',
                                    )}
                                </span>
                            )}
                            <Button
                                onClick={() =>
                                    form.setFieldsValue(initialFormValues)
                                }
                            >
                                Повторить
                            </Button>
                        </Space>
                    }
                />
            ) : categoryAttrs.length === 0 ? (
                <Alert
                    type='info'
                    message='Для категории не настроены атрибуты'
                />
            ) : (
                <Form form={form} layout='vertical' preserve={false}>
                    <AttributesForm attributes={categoryAttrs} />
                </Form>
            )}
        </Modal>
    );
}

export default ProductAttributesModal;
