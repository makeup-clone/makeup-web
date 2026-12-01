import {Outlet} from "react-router";
import AdminSidebar from "./AdminSidebar.tsx";

const AdminLayout = () => {
    return (
        <div className="flex min-h-screen flex-col bg-cream-light md:flex-row">
            <AdminSidebar/>
            <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
                <Outlet/>
            </main>
        </div>
    );
};

export default AdminLayout;
