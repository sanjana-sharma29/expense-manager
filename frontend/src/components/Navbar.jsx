
import React from 'react'
import { navbarStyles } from '../assets/dummyStyle'
import img1 from '../assets/logo.png';

const Navbar = ({user: propUser,onLogout}) => {
  const navigate =userNavigate();
  return (
<header className={navbarStyles.header}>
  <div className={navbarStyles.container}>
    {/* logo */}
    <div onClick={() => navigate("/") } className={navbarStyles.logoContainer}>
      <div className={navbarStyles.logoImage}>
        <img src="{img1}" alt="logo" />
      </div>
    </div>
  </div>

</header>

  )
}

export default Navbar
