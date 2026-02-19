// src/views/discount.tsx
import React, { useState } from 'react';
import {
    useGetCurrentDiscontQuery,
    useCreateDiscontMutation,
    useDeleteDiscontMutation,
    type GlobalDiscont,
} from '../service/globalDiscont.service';

const DiscountView: React.FC = () => {
    const {
        data: currentDiscount,
        isLoading,
        error,
    } = useGetCurrentDiscontQuery();
    const [createDiscount, { isLoading: isCreating }] =
        useCreateDiscontMutation();
    const [deleteDiscount, { isLoading: isDeleting }] =
        useDeleteDiscontMutation();

    const [formData, setFormData] = useState({
        discont: 'discont' as 'discont' | 'invisible',
        discountMode: 'PERCENT' as 'PERCENT' | 'FIXED',
        value: 0,
        isActive: true,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createDiscount(formData).unwrap();
            setFormData({
                discont: 'discont',
                discountMode: 'PERCENT',
                value: 0,
                isActive: true,
            });
            alert('Скидка создана успешно!');
        } catch (error) {
            console.error('Error creating discount:', error);
            alert('Ошибка при создании скидки');
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Вы уверены, что хотите удалить эту скидку?')) {
            try {
                await deleteDiscount(id).unwrap();
                alert('Скидка удалена успешно!');
            } catch (error) {
                console.error('Error deleting discount:', error);
                alert('Ошибка при удалении скидки');
            }
        }
    };

    const formatValue = (discount: GlobalDiscont) => {
        const value = parseFloat(discount.value);
        return discount.discountMode === 'PERCENT' ? `${value}%` : `${value} ₸`;
    };

    if (isLoading) return <div className='p-6'>Загрузка...</div>;
    if (error)
        return <div className='p-6 text-red-600'>Ошибка загрузки данных</div>;

    return (
        <div className='p-6 max-w-4xl mx-auto'>
            <h1 className='text-2xl font-bold mb-6'>
                Управление глобальными скидками
            </h1>

            {/* Текущая скидка */}
            <div className='bg-white rounded-lg shadow-md p-6 mb-6'>
                <h2 className='text-lg font-semibold mb-4'>
                    Текущая активная скидка
                </h2>
                {currentDiscount ? (
                    <div className='border rounded-lg p-4'>
                        <div className='flex justify-between items-start'>
                            <div>
                                <div className='flex items-center gap-2 mb-2'>
                                    <span
                                        className={`px-2 py-1 rounded text-sm font-medium ${
                                            currentDiscount.isActive
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-gray-100 text-gray-800'
                                        }`}
                                    >
                                        {currentDiscount.isActive
                                            ? 'Активна'
                                            : 'Неактивна'}
                                    </span>
                                    <span
                                        className={`px-2 py-1 rounded text-sm ${
                                            currentDiscount.discont ===
                                            'discont'
                                                ? 'bg-blue-100 text-blue-800'
                                                : 'bg-purple-100 text-purple-800'
                                        }`}
                                    >
                                        {currentDiscount.discont === 'discont'
                                            ? 'Видимая'
                                            : 'Скрытая'}
                                    </span>
                                </div>
                                <div className='text-2xl font-bold text-red-600'>
                                    {formatValue(currentDiscount)}
                                </div>
                                <div className='text-sm text-gray-500 mt-1'>
                                    Создана:{' '}
                                    {new Date(
                                        currentDiscount.createdAt,
                                    ).toLocaleString('ru-RU')}
                                </div>
                            </div>
                            <button
                                onClick={() => handleDelete(currentDiscount.id)}
                                disabled={isDeleting}
                                className='px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50'
                            >
                                {isDeleting ? 'Удаление...' : 'Удалить'}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className='text-gray-500 text-center py-8'>
                        Нет активной скидки
                    </div>
                )}
            </div>

            {/* Форма создания новой скидки */}
            <div className='bg-white rounded-lg shadow-md p-6'>
                <h2 className='text-lg font-semibold mb-4'>
                    Создать новую скидку
                </h2>
                <form onSubmit={handleSubmit} className='space-y-4'>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>
                                Тип отображения
                            </label>
                            <select
                                value={formData.discont}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        discont: e.target.value as
                                            | 'discont'
                                            | 'invisible',
                                    })
                                }
                                className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
                            >
                                <option value='discont'>Видимая скидка</option>
                                <option value='invisible'>
                                    Скрытая скидка
                                </option>
                            </select>
                            <p className='text-xs text-gray-500 mt-1'>
                                Видимая - показывается пользователям, скрытая -
                                применяется без уведомления
                            </p>
                        </div>

                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>
                                Режим скидки
                            </label>
                            <select
                                value={formData.discountMode}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        discountMode: e.target.value as
                                            | 'PERCENT'
                                            | 'FIXED',
                                    })
                                }
                                className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
                            >
                                <option value='PERCENT'>Процентная</option>
                                <option value='FIXED'>
                                    Фиксированная сумма
                                </option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                            Значение скидки
                        </label>
                        <div className='relative'>
                            <input
                                type='number'
                                step={
                                    formData.discountMode === 'PERCENT'
                                        ? '0.01'
                                        : '1'
                                }
                                min='0'
                                max={
                                    formData.discountMode === 'PERCENT'
                                        ? '100'
                                        : undefined
                                }
                                value={formData.value}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        value: parseFloat(e.target.value) || 0,
                                    })
                                }
                                className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
                                placeholder={
                                    formData.discountMode === 'PERCENT'
                                        ? 'Введите проценты (0-100)'
                                        : 'Введите сумму в тенге'
                                }
                                required
                            />
                            <div className='absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none'>
                                <span className='text-gray-500 text-sm'>
                                    {formData.discountMode === 'PERCENT'
                                        ? '%'
                                        : '₸'}
                                </span>
                            </div>
                        </div>
                        {formData.discountMode === 'PERCENT' && (
                            <p className='text-xs text-gray-500 mt-1'>
                                Введите значение от 0.01 до 100
                            </p>
                        )}
                    </div>

                    <div className='flex items-center'>
                        <input
                            type='checkbox'
                            id='isActive'
                            checked={formData.isActive}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    isActive: e.target.checked,
                                })
                            }
                            className='h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded'
                        />
                        <label
                            htmlFor='isActive'
                            className='ml-2 block text-sm text-gray-900'
                        >
                            Активировать скидку сразу
                        </label>
                    </div>

                    <div className='pt-4'>
                        <button
                            type='submit'
                            disabled={isCreating || formData.value <= 0}
                            className='w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed'
                        >
                            {isCreating ? 'Создание...' : 'Создать скидку'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Информация */}
            <div className='mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4'>
                <h3 className='text-sm font-medium text-blue-800 mb-2'>
                    Важная информация:
                </h3>
                <ul className='text-sm text-blue-700 space-y-1'>
                    <li>
                        • При создании активной скидки все предыдущие скидки
                        автоматически деактивируются
                    </li>
                    <li>
                        • Видимая скидка показывается пользователям с
                        зачеркнутой старой ценой
                    </li>
                    <li>
                        • Скрытая скидка применяется без визуального уведомления
                    </li>
                    <li>• Процентная скидка рассчитывается от цены товара</li>
                    <li>
                        • Фиксированная скидка не может превышать цену товара
                    </li>
                </ul>
            </div>
        </div>
    );
};

export default DiscountView;
