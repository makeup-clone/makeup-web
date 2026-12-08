import { Outlet} from "react-router";
import Header from "./Header.tsx";
import {AuthModal} from "./modal/AuthModal.tsx";
import Footer from "./Footer.tsx";

const Layout =()=> {
    return (
        <div className={"flex flex-col min-h-screen"}>
            <Header/>
            <main className={"px-4 sm:px-8 overflow-x-clip flex-1"}>
                <Outlet />
                <AuthModal/>
            </main>
            <Footer/>
        </div>
    );
}

export default Layout;