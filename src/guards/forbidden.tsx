import React from 'react';
import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';

export const ForbiddenView: React.FC = () => {
    const navigate = useNavigate();
    return (
        <Result
            status='403'
            title='Нет доступа'
            subTitle='У вас недостаточно прав для просмотра этой страницы.'
            extra={
                <Button type='primary' onClick={() => navigate('/dashboard')}>
                    На главную
                </Button>
            }
        />
    );
};
