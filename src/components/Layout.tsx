import { Outlet} from "react-router";
import Header from "./Header.tsx";
import {AuthModal} from "./modal/AuthModal.tsx";
import Footer from "./Footer.tsx";
import {Snowfall} from "react-snowfall";

const Layout =()=> {
    return (
        <div className={"flex flex-col min-h-screen"}>
            <Snowfall
                color="#f1f5f9"
                snowflakeCount={80}
                radius={[1, 3.5]}
                speed={[0.5, 1.5]}
                wind={[-0.3, 0.7]}
                style={{
                    position: "fixed",
                    width: "100vw",
                    height: "100vh",
                    zIndex: 50,
                    pointerEvents: "none",
                }}
            />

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