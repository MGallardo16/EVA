import { useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";

import { CartProvider } from "./context/CarritoContext";
import { AuthProvider, AuthContext } from "./context/Autenticacion";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Inicio";
import Productos from "./pages/Productos";
import ProductoDetalle from "./pages/ProductoDetalle";
import Carrito from "./pages/Carrito";
import Blog from "./pages/Blog";
import Contacto from "./pages/Contacto";
import Login from "./pages/Login";
import PerfilUsuario from "./pages/Perfil.jsx";

import Dashboard from "./pages/DashboardAdmin";
import Usuarios from "./pages/ADMIN/Usuarios.jsx";
import Administradores from "./pages/ADMIN/Administradores.jsx";
import Categorias from "./pages/ADMIN/Categorias.jsx";
import Ordenes from "./pages/ADMIN/Ordenes.jsx";
import Reportes from "./pages/ADMIN/Reportes.jsx";
import Perfil from "./pages/ADMIN/Perfil.jsx";
import ProductosAdmin from "./pages/ADMIN/Productos.jsx";
import Checkout from "./pages/Checkout.jsx";
import RetornoWebpay from "./pages/RetornoWebpay";

function PrivateRoute({ children }) {
  const { usuario } = useContext(AuthContext);

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (usuario.rol !== "admin" && usuario.rol !== "vendedor") {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AdminOnlyRoute({ children }) {
  const { usuario } = useContext(AuthContext);

  if (usuario?.rol !== "admin") {
    return <Navigate to="/dashboard/productos" replace />;
  }

  return children;
}

function LayoutContent() {
  const location = useLocation();
  const esRutaAdmin = location.pathname.startsWith("/dashboard");

  return (
    <div className="d-flex flex-column min-vh-100">
      {!esRutaAdmin && <Navbar />}

      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/producto/:id" element={<ProductoDetalle />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/login" element={<Login />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/checkout/retorno" element={<RetornoWebpay />} />
          <Route path="/perfil" element={<PerfilUsuario />} />

          <Route
            path="/dashboard/*"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          >
            {/* Accesibles para ADMIN y VENDEDOR */}
            <Route path="productos" element={<ProductosAdmin />} />
            <Route path="ordenes" element={<Ordenes />} />

            {/* Zonas exclusivas de ADMIN */}
            <Route path="usuarios" element={<AdminOnlyRoute><Usuarios /></AdminOnlyRoute>} />
            <Route path="administradores" element={<AdminOnlyRoute><Administradores /></AdminOnlyRoute>} />
            <Route path="categorias" element={<AdminOnlyRoute><Categorias /></AdminOnlyRoute>} />
            <Route path="reportes" element={<AdminOnlyRoute><Reportes /></AdminOnlyRoute>} />
            <Route path="perfil" element={<AdminOnlyRoute><Perfil /></AdminOnlyRoute>} />
          </Route>
        </Routes>
      </main>

      {!esRutaAdmin && <Footer />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <LayoutContent />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;