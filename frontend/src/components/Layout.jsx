import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const Layout = ({ onLogout, user }) => {
  return (
    <div className="flex min-h-screen bg-[#FDF8F7]">
      {/* Sidebar - fixed on desktop, toggleable on mobile */}
      <Sidebar user={user} onLogout={onLogout} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:ml-72 transition-all duration-300">
        <Navbar user={user} onLogout={onLogout} />
        
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
