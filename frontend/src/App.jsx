import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ThemeContext } from "./ThemeContext";
import useToggle from "./hooks/useToggle";
import AuthProvider from "./context/AuthProvider";
import BuildingProvider from "./context/BuildingProvider";
import useAuth from "./hooks/useAuth";
import useBuilding from "./hooks/useBuilding";
import RoutePrivee from "./components/RoutePrivee";
import Layout from "./components/Layout";
import ModaleResolution from "./components/ModaleResolution";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Building from "./pages/Building";
import Alerts from "./pages/Alerts";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Demo from "./pages/Demo";
import { MODE_DEMO } from "./api/client";
import { accueil } from "./utils";

function Accueil() {
  const { user } = useAuth();
  return <Navigate to={user ? accueil(user.role) : "/login"} replace />;
}

// La modale de résolution est partagée par /building et /alerts
function Espace() {
  const { user } = useAuth();
  const { resoudre } = useBuilding();
  const [aResoudre, setAResoudre] = useState(null);
  const staff = ["concierge", "admin"];
  return (
    <>
      <Routes>
        <Route element={<RoutePrivee><Layout /></RoutePrivee>}>
          <Route path="/dashboard" element={<RoutePrivee roles={["resident"]}><Dashboard /></RoutePrivee>} />
          <Route path="/building" element={<RoutePrivee roles={staff}><Building onResoudre={setAResoudre} /></RoutePrivee>} />
          <Route path="/alerts" element={<RoutePrivee roles={staff}><Alerts onResoudre={setAResoudre} /></RoutePrivee>} />
          <Route path="/users" element={<RoutePrivee roles={["admin"]}><Users /></RoutePrivee>} />
          {MODE_DEMO && <Route path="/demo" element={<RoutePrivee roles={["admin"]}><Demo /></RoutePrivee>} />}
        </Route>
        <Route path="*" element={<Accueil />} />
      </Routes>
      {aResoudre && (
        <ModaleResolution
          alerte={aResoudre}
          onFermer={() => setAResoudre(null)}
          onConfirmer={(id, note) => {
            resoudre(id, user.nom, note);
            setAResoudre(null);
          }}
        />
      )}
    </>
  );
}

function App() {
  const [sombre, basculerSombre] = useToggle(false);
  return (
    <ThemeContext.Provider value={{ sombre, basculerSombre }}>
      <div className={sombre ? "dark" : ""}>
        <div className="min-h-screen bg-fond text-encre">
          <BrowserRouter>
            <AuthProvider>
              <BuildingProvider>
                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/*" element={<Espace />} />
                </Routes>
              </BuildingProvider>
            </AuthProvider>
          </BrowserRouter>
        </div>
      </div>
    </ThemeContext.Provider>
  );
}

export default App;
