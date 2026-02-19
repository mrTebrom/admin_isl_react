import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export const isFetchBaseQueryError = (
    error: unknown,
): error is FetchBaseQueryError & { data?: { message?: string } } => {
    return typeof error === 'object' && error != null && 'status' in error;
};
