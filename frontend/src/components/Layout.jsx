import { Outlet } from "react-router-dom";
import { styles } from "../assets/dummyStyle";
import Navbar from "./Navbar";

const Layout = ({ onLogout, user }) => {
  return (
    <div className={styles.layout.root}>
      <Navbar user={user} onLogout={onLogout} />
      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-6">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
