import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';

// Универсальный извлекатель ролей: поддерживает
// - roles?: RoleModel[]
// - roles?: RoleModel
// - отсутствие roles вовсе
type RoleLike = { value: string };
type WithRolesArray = { roles: RoleLike[] };
type WithRoleSingle = { roles: RoleLike };

function extractRoleValues(user: unknown): string[] {
    if (!user || typeof user !== 'object') return [];
    const u = user as Partial<WithRolesArray & WithRoleSingle>;

    // roles: RoleModel[]
    if (Array.isArray((u as WithRolesArray).roles)) {
        return ((u as WithRolesArray).roles || [])
            .map((r) => r?.value)
            .filter(Boolean) as string[];
    }
    // roles: RoleModel
    if (
        (u as WithRoleSingle).roles &&
        typeof (u as WithRoleSingle).roles?.value === 'string'
    ) {
        return [(u as WithRoleSingle).roles!.value];
    }
    // roles отсутствует
    return [];
}

interface RequireAuthProps {
    children: React.ReactNode;
    /** Разрешенные роли по value, например: ['ADMIN'] */
    allow?: string[];
}

const RequireAuth: React.FC<RequireAuthProps> = ({ children, allow }) => {
    const location = useLocation();

    // важное: берём из вашего слайса user
    const { accessToken: token, user } = useAppSelector((s) => s.user);

    if (!token) {
        return <Navigate to='/auth' replace state={{ from: location }} />;
    }

    if (allow && allow.length > 0) {
        const roleValues = extractRoleValues(user);
        const allowed = allow.some((r) => roleValues.includes(r));
        if (!allowed) {
            return <Navigate to='/auth' replace />;
        }
    }

    return <>{children}</>;
};

export default RequireAuth;
