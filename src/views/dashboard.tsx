import React, { useEffect, useState } from 'react';
import {
    TrademarkCircleOutlined,
    TagOutlined,
    DropboxOutlined,
    PictureOutlined,
    ShoppingCartOutlined,
    HomeOutlined,
    PercentageOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import {
    Button,
    Flex,
    Layout,
    Menu,
    Space,
    Typography,
    theme,
    Spin,
    Grid,
} from 'antd';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import { useLogoutMutation, useMeQuery } from '../service/auth.service';

const { Header, Content, Sider, Footer } = Layout;
const { Text } = Typography;

const items: MenuProps['items'] = [
    {
        key: '/dashboard',
        icon: <HomeOutlined />,
        label: <Link to='/dashboard'>Главная</Link>,
    },
    {
        key: '/dashboard/categories',
        icon: <TagOutlined />,
        label: <Link to='/dashboard/categories'>Категории</Link>,
    },
    {
        key: '/dashboard/products',
        icon: <DropboxOutlined />,
        label: <Link to='products'>Товары</Link>,
    },
    {
        key: '/dashboard/brands',
        icon: <TrademarkCircleOutlined />,
        label: <Link to='brands'>Брэнды</Link>,
    },
    {
        key: '/dashboard/sliders',
        icon: <PictureOutlined />,
        label: <Link to='sliders'>Слайдер</Link>,
    },
    {
        key: '/dashboard/leader',
        icon: <ShoppingCartOutlined />,
        label: <Link to='leaders'>Лидер продаж</Link>,
    },
    {
        key: '/dashboard/discounts',
        icon: <PercentageOutlined />,
        label: <Link to='discounts'>Глобальные скидки</Link>,
    },
];

export const DashboardView: React.FC = () => {
    const { sm } = Grid.useBreakpoint();

    const location = useLocation();
    const navigate = useNavigate();
    const { user, accessToken, initialized } = useAppSelector((s) => s.user);
    const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

    const { isFetching: isMeFetching } = useMeQuery(undefined);

    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    useEffect(() => {
        if (initialized && !accessToken) navigate('/auth', { replace: true });
    }, [initialized, accessToken, navigate]);

    const onExit = async () => {
        try {
            await logout().unwrap();
        } finally {
            navigate('/auth', { replace: true });
        }
    };

    const selectedKeys = [location.pathname];
    const defaultOpenKeys = location.pathname.startsWith('/dashboard/products')
        ? ['products']
        : [];

    const isBusy = isMeFetching || isLoggingOut;
    const [colaps, setColaps] = useState(true);
    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Header
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    background: colorBgContainer,
                    ...(sm ? {} : { padding: 3 }),
                }}
            >
                <Flex
                    justify='space-between'
                    style={{ width: '100%', alignItems: 'center' }}
                >
                    <Text
                        strong
                        style={{
                            padding: sm ? '6px 18px' : 4,
                            background: '#334454',
                            color: '#ffffff',
                            borderRadius: 12,
                        }}
                    >
                        ISL Admin
                    </Text>
                    <Space align='center'>
                        <Text>
                            Привет,&nbsp;
                            <strong>
                                {user?.username ||
                                    user?.email ||
                                    'администратор'}
                            </strong>
                        </Text>
                        <Button onClick={onExit} danger loading={isLoggingOut}>
                            Выход
                        </Button>
                    </Space>
                </Flex>
            </Header>

            <Layout>
                <Sider
                    width={200}
                    collapsible
                    collapsed={colaps}
                    onCollapse={(colaps) => setColaps(colaps)}
                >
                    <Menu
                        mode='inline'
                        selectedKeys={selectedKeys}
                        defaultOpenKeys={defaultOpenKeys}
                        style={{ height: '100%', borderInlineEnd: 0 }}
                        items={items}
                    />
                </Sider>

                <Layout
                    style={{
                        padding: sm ? '0 24px 24px' : 0,
                        paddingLeft: sm ? 24 : 0,
                    }}
                >
                    <Content
                        style={{
                            padding: sm ? 24 : 3,
                            margin: 0,
                            minHeight: 280,
                            background: colorBgContainer,
                            borderRadius: borderRadiusLG,
                            position: 'relative',
                        }}
                    >
                        {isBusy && (
                            <Flex
                                align='center'
                                justify='center'
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    background: 'rgba(255,255,255,0.4)',
                                    zIndex: 2,
                                }}
                            >
                                <Spin />
                            </Flex>
                        )}
                        <Outlet />
                    </Content>

                    {/* ⬇️ Добавленный footer */}
                    <Footer
                        style={{
                            textAlign: 'center',
                            background: colorBgContainer,
                            marginTop: 16,
                            borderRadius: borderRadiusLG,
                        }}
                    >
                        <Text type='secondary'>
                            © {new Date().getFullYear()} Команда HTK — данные
                            проекта и разработка.
                        </Text>
                    </Footer>
                </Layout>
            </Layout>
        </Layout>
    );
};
