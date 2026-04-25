import React from 'react'
import Layout from './components/Layout'
import { Routes, Route, useNavigate } from "react-router-dom";
import Dashboard from './components/Dashboard'


const App = () => {
  const [user,setUser]= useState(null);
  const [token,setToken]=userState(null);
  
  const navigate = useNavigate();

  const clearAuth =() => {
    try{
     localStorage.removeItem("user");
     localStorage.removeItem("token");
     sessionStorage.removeItem("user");
     sessionStorage.removeItem("token");

    }
    catch(error){
    console.error("clearAuth error:", error);
    }
    setUser(null);
    setToken(null);
  };
  const handleLogout=()=>{
    clearAuth();
    Navigate("/login");
  }
  return (
<>
   <Routers>
    <Route element={ <Layout/>}>
    <Route path='/' element={<Dashboard/>}></Route>

      </Route>
    </Routers>
</>
  )
}

export default App;
