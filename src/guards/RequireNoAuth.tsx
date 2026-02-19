import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';

const RequireNoAuth: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const location = useLocation();
    const { accessToken: token } = useAppSelector((s) => s.user);
    console.log(token);
    if (token) {
        const to = (location.state as any)?.from?.pathname || '/dashboard';
        return <Navigate to={to} replace />;
    }
    return <>{children}</>;
};

export default RequireNoAuth;
