import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Spin } from 'antd';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useRefreshMutation } from '../service/auth.service';
import { markInitialized } from '../store/reducer/auth';

// мапа ID -> имя роли (подстрой при необходимости)
const ROLE_ID_MAP: Record<number, string> = {
    1: 'USER',
    2: 'ADMIN',
    3: 'MANAGER',
};

type RoleObj = Partial<{
    value: string;
    values: string;
    code: string;
    name: string;
    slug: string;
}>;
type WithRolesArray = { roles?: Array<string | RoleObj> };
type WithRoleSingle = { role?: string | RoleObj };
type WithRoleId = { roleId?: number };
type WithFlags = { isAdmin?: boolean; isManager?: boolean; type?: string };

const norm = (s: string) =>
    String(s ?? '')
        .trim()
        .replace(/^ROLE[-_ ]?/i, '')
        .toUpperCase();

function rolesOf(user: unknown): string[] {
    if (!user || typeof user !== 'object') return [];
    const u = user as WithRolesArray & WithRoleSingle & WithRoleId & WithFlags;
    const out = new Set<string>();

    const push = (v?: unknown) => {
        if (!v) return;
        if (typeof v === 'string') out.add(norm(v));
        else if (typeof v === 'object') {
            const o = v as RoleObj;
            const raw = o.values ?? o.value ?? o.code ?? o.name ?? o.slug;
            if (raw) out.add(norm(String(raw)));
        }
    };

    if (Array.isArray(u.roles)) u.roles.forEach(push);
    if (u.role) push(u.role);
    if (typeof u.roleId === 'number' && ROLE_ID_MAP[u.roleId])
        out.add(ROLE_ID_MAP[u.roleId]);
    if ((u as WithFlags).isAdmin) out.add('ADMIN');
    if ((u as WithFlags).isManager) out.add('MANAGER');
    if ((u as WithFlags).type) out.add(norm((u as WithFlags).type!));

    return Array.from(out);
}

const RequireAuth: React.FC<{
    children: React.ReactNode;
    allow?: string[];
}> = ({ children, allow }) => {
    const location = useLocation();
    const dispatch = useAppDispatch();
    const {
        accessToken: token,
        user,
        initialized,
    } = useAppSelector((s) => s.user);

    // 1) При первом заходе пробуем восстановиться по refresh-куке
    const [refresh, { isLoading: refreshing }] = useRefreshMutation();
    useEffect(() => {
        if (!initialized) {
            (async () => {
                try {
                    await refresh(undefined).unwrap();
                } catch {
                } finally {
                    dispatch(markInitialized());
                }
            })();
        }
    }, [initialized, refresh, dispatch]);

    // 2) Пока инициализируемся — спиннер
    if (!initialized || refreshing) {
        return (
            <div
                style={{
                    display: 'grid',
                    placeItems: 'center',
                    minHeight: 240,
                }}
            >
                <Spin />
            </div>
        );
    }

    // 3) После попытки refresh: если токена нет — на логин
    if (!token) {
        return <Navigate to='/' replace state={{ from: location }} />;
    }

    // 4) Проверка ролей (если задана)
    if (allow?.length) {
        const allowSet = new Set(allow.map(norm));
        const ok = rolesOf(user).some((r) => allowSet.has(r));
        if (!ok) return <Navigate to='/forbidden' replace />;
    }

    return <>{children}</>;
};

export default RequireAuth;
