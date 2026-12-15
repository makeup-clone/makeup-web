import {Navigate, Route, Routes} from "react-router";
import AdminLayout from "./components/admin/AdminLayout.tsx";
import AdminCategories from "./pages/admin/AdminCategories.tsx";
import AdminProducts from "./pages/admin/AdminProducts.tsx";
import AdminProductEdit from "./pages/admin/AdminProductEdit.tsx";
import Layout from "./components/Layout.tsx";
import Home from "./pages/Home.tsx";
import Catalog from "./pages/Catalog.tsx";
import AboutUs from "./pages/AboutUs.tsx";
import Contacts from "./pages/Contacts.tsx";
import Basket from "./pages/Basket.tsx";
import NotFound from "./pages/NotFound.tsx";
import Profile from "./pages/Profile.tsx";
import {AdminRoute, GuestRoute, PrivateRoute} from "./routes/RoutesGuard.tsx";
import {useAuth} from "./hooks/useAuth.ts";
import {useAuthModal} from "./hooks/useAuthModal.ts";
import {useLogoutMutation} from "./apis/authApi.ts";
import {TestCategoryComponent} from "./components/TestCategoryComponent.tsx";
import Favorites from "./pages/Favorites.tsx";


function App() {
    const { user, isLoading, isAuthenticated } = useAuth();
    const { openForgotPassword, openEmailVerification, openLogin } = useAuthModal();
    const [ logout ] = useLogoutMutation();

    return (
        <>
            <Routes>
                <Route path="/" element={<Layout/>}>
                    <Route index element={<Home/>} />
                    <Route path="/about-us" element={<AboutUs/>} />
                    <Route path="/contacts" element={<Contacts/>} />
                    <Route path="/basket" element={<Basket isAuthenticated={isAuthenticated}
                                                           openLogin={openLogin}
                    />} />
                    <Route path="/favorites" element={<Favorites isAuthenticated={isAuthenticated}
                                                           openLogin={openLogin}
                    />} />

                    <Route element={<GuestRoute/>}>
                        {/*Захищений маршрут від авторизованих користувачів*/}
                    </Route>

                    <Route element={<PrivateRoute/>}>
                        {/*Захищений маршрут від неавторизованих користувачів*/}
                        <Route path="/catalog" element={<Catalog/>} />
                        <Route path="/catalog/*" element={<TestCategoryComponent/>} />
                        <Route path="/profile" element={<Profile isLoading={isLoading}
                                                                 user={user}
                                                                 onOpenForgotPassword={openForgotPassword}
                                                                 onOpenEmailVerification={openEmailVerification}
                                                                 onLogout={ async ()=> {
                                                                     await logout().unwrap();
                                                                 }
                        }/>} />
                    </Route>

                    <Route element={<AdminRoute/>}>
                        {/*Захищений маршрут від неавторизованих користувачів і тих хто НЕ містить роль - Адмін*/}
                        <Route path="/admin" element={<AdminLayout/>}>
                            <Route index element={<Navigate to="categories" replace />} />
                            <Route path="categories" element={<AdminCategories/>} />
                            <Route path="products" element={<AdminProducts/>} />
                            <Route path="products/new" element={<AdminProductEdit/>} />
                            <Route path="products/:id" element={<AdminProductEdit/>} />
                        </Route>
                    </Route>

                    <Route path="*" element={<NotFound/>} />
                </Route>
            </Routes>
        </>
    )
}

export default App
