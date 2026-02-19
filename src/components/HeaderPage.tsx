import { Flex, Typography, Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';

const { Title } = Typography;
interface IProps {
    title: string;
    nameButton: string;
    create: () => void;
}
export const HeaderPage = ({ title, nameButton, create }: IProps) => {
    return (
        <Flex
            align='center'
            justify='space-between'
            style={{ marginBottom: 16 }}
        >
            <Title level={3} style={{ margin: 0 }}>
                {title}
            </Title>
            <Button
                icon={<PlusOutlined />}
                variant='solid'
                color='blue'
                onClick={create}
            >
                {nameButton}
            </Button>
        </Flex>
    );
};
