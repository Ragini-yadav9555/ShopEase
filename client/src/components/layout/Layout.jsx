import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

/**
 * Main layout wrapper — Navbar + page content + Footer.
 * The dark-mode class is applied to <html> by ThemeProvider,
 * so all tailwind `dark:` variants work automatically here.
 */
const Layout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-dark-900 transition-colors duration-300">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
