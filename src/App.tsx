import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthView } from './views/auth.tsx';
import { DashboardView } from './views/dashboard.tsx';
import { CategoryView } from './views/category.tsx';
import { ProductView } from './views/product.tsx';
import { BrandView } from './views/brand.tsx';
import { SliderView } from './views/slider.tsx';
import { LeaderView } from './views/leader.tsx';
import DiscountView from './views/discount.tsx';
import { ForbiddenView } from './guards/forbidden.tsx';

import RequireAuth from './guards/RequireAuth';
import RequireNoAuth from './guards/RequireNoAuth';
import { Home } from './views/home.tsx';

function App() {
    return (
        <BrowserRouter basename='/admin'>
            <Routes>
                {/* Логин доступен только неавторизованным */}
                <Route
                    path='/'
                    element={
                        <RequireNoAuth>
                            <AuthView />
                        </RequireNoAuth>
                    }
                />

                {/* Всё внутри /dashboard — только для авторизованных */}
                <Route
                    path='/dashboard'
                    element={
                        <RequireAuth>
                            <DashboardView />
                        </RequireAuth>
                    }
                >
                    <Route index element={<Home />} />
                    {/* Ролевые ограничения — по желанию */}
                    <Route
                        path='categories'
                        element={
                            <RequireAuth allow={['ADMIN', 'admin']}>
                                <CategoryView />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path='products'
                        element={
                            <RequireAuth allow={['ADMIN', 'admin']}>
                                <ProductView />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path='brands'
                        element={
                            <RequireAuth allow={['ADMIN', 'admin']}>
                                <BrandView />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path='sliders'
                        element={
                            <RequireAuth allow={['ADMIN', 'admin']}>
                                <SliderView />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path='leaders'
                        element={
                            <RequireAuth allow={['ADMIN', 'admin']}>
                                <LeaderView />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path='discounts'
                        element={
                            <RequireAuth allow={['ADMIN', 'admin']}>
                                <DiscountView />
                            </RequireAuth>
                        }
                    />
                </Route>

                {/* 403 */}
                <Route path='/forbidden' element={<ForbiddenView />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
