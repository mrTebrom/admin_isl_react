import React, { useEffect } from 'react';
import {
    Row,
    Col,
    Card,
    Alert,
    Form,
    Input,
    Button,
    Typography,
    Divider,
} from 'antd';
import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import { useLoginMutation } from '../service/auth.service';

const { Title, Text } = Typography;

const isEmail = (str: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);
// упрощённый e164
const isPhone = (str: string) => /^\+?[1-9]\d{7,14}$/.test(str);

// Приводим ошибки RTK Query к читаемому тексту
function getErrorMessage(err: unknown): string | null {
    if (!err) return null;
    // FetchBaseQueryError
    if (typeof err === 'object' && err !== null && 'status' in err) {
        const e = err as any;
        const data = e.data;
        if (typeof data === 'string') return data;
        if (data?.message) return String(data.message);
        return 'Ошибка запроса';
    }
    // SerializedError
    if (typeof err === 'object' && err !== null && 'message' in err) {
        return String((err as any).message || 'Произошла ошибка');
    }
    return 'Произошла ошибка';
}

export const AuthView: React.FC = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();

    // состояние авторизации из слайса (зарегистрирован как "user" в store/index.ts)
    const { user, accessToken } = useAppSelector((s) => s.user);

    // RTK Query: логин
    const [login, { isLoading, error }] = useLoginMutation();
    const errorMsg = getErrorMessage(error);

    // если уже авторизованы — отправляем на dashboard
    useEffect(() => {
        if (user && accessToken) {
            navigate('/dashboard', { replace: true });
        }
    }, [user, accessToken, navigate]);

    const onFinish = async (values: { login: string; password: string }) => {
        const payload = {
            password: values.password,
            email: isEmail(values.login) ? values.login : undefined,
            phone:
                !isEmail(values.login) && isPhone(values.login)
                    ? values.login
                    : undefined,
        };

        try {
            await login(payload).unwrap(); // положит access в слайс через onQueryStarted
            navigate('/dashboard', { replace: true });
        } catch {
            // ошибка уже обработается и попадёт в `error`, `Alert` её покажет
        }
    };

    return (
        <Row
            align='middle'
            justify='center'
            style={{
                minHeight: '100vh',
                padding: 16,
                background:
                    'linear-gradient(135deg, rgba(24,144,255,0.08) 0%, rgba(111,66,193,0.08) 100%)',
            }}
        >
            <Col xs={24} sm={20} md={12} lg={8} xl={7}>
                <Card
                    bordered={false}
                    style={{
                        borderRadius: 16,
                        boxShadow:
                            '0 10px 30px rgba(0,0,0,0.06), 0 6px 12px rgba(0,0,0,0.04)',
                    }}
                    bodyStyle={{ padding: 28 }}
                >
                    <div style={{ textAlign: 'center', marginBottom: 8 }}>
                        <Title level={3} style={{ marginBottom: 4 }}>
                            ISL Admin
                        </Title>
                        <Text type='secondary'>Вход в панель управления</Text>
                    </div>

                    <Divider style={{ margin: '16px 0 24px' }} />

                    {errorMsg ? (
                        <Alert
                            type='error'
                            message={errorMsg}
                            showIcon
                            style={{ marginBottom: 16 }}
                        />
                    ) : null}

                    <Form
                        form={form}
                        layout='vertical'
                        name='admin-login'
                        requiredMark={false}
                        onFinish={onFinish}
                        autoComplete='off'
                        disabled={isLoading}
                    >
                        <Form.Item
                            label='Email или телефон'
                            name='login'
                            rules={[
                                {
                                    required: true,
                                    message: 'Введите email или телефон',
                                },
                                {
                                    validator: async (_, value) => {
                                        if (!value) return Promise.resolve();
                                        if (isEmail(value) || isPhone(value))
                                            return Promise.resolve();
                                        return Promise.reject(
                                            new Error(
                                                'Укажите корректный email или телефон',
                                            ),
                                        );
                                    },
                                },
                            ]}
                        >
                            <Input
                                size='large'
                                allowClear
                                prefix={<MailOutlined />}
                                placeholder='name@domain.com или +7700XXXXXXX'
                            />
                        </Form.Item>

                        <Form.Item
                            label='Пароль'
                            name='password'
                            rules={[
                                { required: true, message: 'Введите пароль' },
                            ]}
                        >
                            <Input.Password
                                size='large'
                                prefix={<LockOutlined />}
                                placeholder='Пароль'
                                onPressEnter={() => form.submit()}
                            />
                        </Form.Item>

                        <Form.Item style={{ marginTop: 12, marginBottom: 0 }}>
                            <Button
                                block
                                type='primary'
                                size='large'
                                htmlType='submit'
                                loading={isLoading}
                            >
                                Войти
                            </Button>
                        </Form.Item>
                    </Form>
                </Card>

                <div style={{ textAlign: 'center', marginTop: 16 }}>
                    <Text type='secondary' style={{ fontSize: 12 }}>
                        © {new Date().getFullYear()} ISL. Доступ только для
                        администраторов.
                    </Text>
                </div>
            </Col>
        </Row>
    );
};
