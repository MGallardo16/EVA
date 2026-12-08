import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/Autenticacion";
import { api } from "../services/api";
import { useNavigate } from "react-router-dom";
import { REGIONES_COMUNAS } from "../utils/regionesComunas";


export default function Perfil() {
  const { usuario, actualizarUsuarioLocal } = useContext(AuthContext);
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [password, setPassword] = useState("");
  const [calle, setCalle] = useState("");
  const [departamento, setDepartamento] = useState("");
  const [region, setRegion] = useState("");
  const [comuna, setComuna] = useState("");
  const [telefono, setTelefono] = useState("");
  const [guardando, setGuardando] = useState(false);

  const comunasDisponibles =
    REGIONES_COMUNAS.find((r) => r.region === region)?.comunas || [];

  useEffect(() => {
    if (!usuario) {
      navigate("/login");
      return;
    }
    setNombre(usuario.nombre || "");
    setCalle(usuario.calle || "");
    setDepartamento(usuario.departamento || "");
    setRegion(usuario.region || "");
    setComuna(usuario.comuna || "");
    setTelefono(usuario.telefono || "");

    api.obtenerPerfilUsuario(usuario.id)
      .then((data) => {
        setNombre(data.nombre || "");
        setCalle(data.calle || "");
        setDepartamento(data.departamento || "");
        setRegion(data.region || "");
        setComuna(data.comuna || "");
        setTelefono(data.telefono || "");
      })
      .catch(() => {});
  }, [usuario, navigate]);

  const handleRegionChange = (nuevaRegion) => {
    setRegion(nuevaRegion);
    setComuna(""); // Reinicia la comuna al cambiar de región
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      const payload = { nombre, password, calle, departamento, region, comuna, telefono };
      const actualizado = await api.actualizarPerfilPropio(usuario.id, payload);
      actualizarUsuarioLocal({
        nombre: actualizado.nombre,
        calle: actualizado.calle || "",
        departamento: actualizado.departamento || "",
        region: actualizado.region || "",
        comuna: actualizado.comuna || "",
        telefono: actualizado.telefono || "",
      });
      setPassword("");
      alert("Perfil actualizado correctamente.");
    } catch (error) {
      alert(error.message || "Error al actualizar perfil.");
    } finally {
      setGuardando(false);
    }
  };

  if (!usuario) return null;

  return (
    <div className="container my-5 text-white">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card bg-dark text-white border-secondary p-4 shadow">
            <div className="d-flex justify-content-between align-items-center border-bottom border-secondary pb-3 mb-4">
              <div>
                <h3 className="mb-0">Mi Perfil de Usuario</h3>
                <small className="text-secondary">{usuario.correo}</small>
              </div>
              <span className="badge bg-info text-dark text-uppercase px-3 py-2">
                Rol: {usuario.rol}
              </span>
            </div>

            <form onSubmit={handleGuardar}>
              <h5 className="text-info mb-3">1. Datos Personales</h5>
              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <label className="form-label text-secondary small">Nombre completo *</label>
                  <input
                    type="text"
                    className="form-control bg-secondary text-white border-0"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-secondary small">Nueva Contraseña (opcional)</label>
                  <input
                    type="password"
                    className="form-control bg-secondary text-white border-0"
                    placeholder="Dejar en blanco para mantener"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <h5 className="text-info mb-3">2. Dirección Predeterminada y Contacto</h5>
              <p className="text-secondary small">
                Esta dirección se cargará automáticamente al momento de realizar tus compras en el Checkout.
              </p>

              <div className="row g-3 mb-3">
                <div className="col-md-8">
                  <label className="form-label text-secondary small">Calle y Número</label>
                  <input
                    type="text"
                    className="form-control bg-secondary text-white border-0"
                    placeholder="Ej: Av. Vicuña Mackenna 4860"
                    value={calle}
                    onChange={(e) => setCalle(e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label text-secondary small">Depto / Block</label>
                  <input
                    type="text"
                    className="form-control bg-secondary text-white border-0"
                    placeholder="Ej: Depto 502"
                    value={departamento}
                    onChange={(e) => setDepartamento(e.target.value)}
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-4">
                  <label className="form-label text-secondary small">Región</label>
                  <select
                    className="form-select bg-secondary text-white border-0"
                    value={region}
                    onChange={(e) => handleRegionChange(e.target.value)}
                  >
                    <option value="">-- Seleccione la región --</option>
                    {REGIONES_COMUNAS.map((item) => (
                      <option key={item.region} value={item.region}>
                        {item.region}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label text-secondary small">Comuna</label>
                  <select
                    className="form-select bg-secondary text-white border-0"
                    value={comuna}
                    onChange={(e) => setComuna(e.target.value)}
                    disabled={!region}
                  >
                    <option value="">-- Seleccione la comuna --</option>
                    {comunasDisponibles.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label text-secondary small">Teléfono (8 dígitos)</label>
                  <input
                    type="text"
                    className="form-control bg-secondary text-white border-0"
                    placeholder="Ej: 91234567"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-success w-100 fw-bold rounded-pill mt-3"
                disabled={guardando}
              >
                {guardando ? "Guardando cambios..." : "Guardar Perfil"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}