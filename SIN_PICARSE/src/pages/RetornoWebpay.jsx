import { useEffect, useState, useContext, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { CartContext } from "../context/CarritoContext";
import { exportarBoletaPDF } from "../utils/GenerarBoletaPDF";

export default function RetornoWebpay() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { vaciarCarrito } = useContext(CartContext);

  const [estado, setEstado] = useState("procesando"); // procesando | aprobado | rechazado
  const [boleta, setBoleta] = useState(null);
  const [mensajeError, setMensajeError] = useState("");
  const ejecutado = useRef(false);

  useEffect(() => {
    if (ejecutado.current) return;
    ejecutado.current = true;

    const tokenWs = searchParams.get("token_ws");
    const tbkToken = searchParams.get("TBK_TOKEN");

    if (tbkToken || !tokenWs) {
      setEstado("rechazado");
      setMensajeError("La transacción fue anulada por el usuario en Webpay.");
      return;
    }

    const procesarRetorno = async () => {
      try {
        const pendienteRaw = sessionStorage.getItem("ordenPendienteWebpay");
        if (!pendienteRaw) {
          throw new Error("No se encontraron los datos de la orden pendiente.");
        }

        const { payload, itemsCarrito, usuario } = JSON.parse(pendienteRaw);
        const resultadoTbk = await api.confirmarPagoWebpay(tokenWs);

        if (resultadoTbk.response_code !== 0 || resultadoTbk.status !== "AUTHORIZED") {
          setEstado("rechazado");
          setMensajeError(`Pago rechazado por Transbank (Código: ${resultadoTbk.response_code}).`);
          return;
        }

        const boletaCreada = await api.crearBoleta(payload);
        sessionStorage.removeItem("ordenPendienteWebpay");

        setBoleta({
          idOrden: boletaCreada.id,
          codigoAutorizacion: resultadoTbk.authorization_code,
          fecha: new Date(boletaCreada.fecha).toLocaleString("es-CL"),
          usuario: boletaCreada.usuario?.nombre || usuario.nombre || usuario.correo,
          items: itemsCarrito,
          total: boletaCreada.total,
          direccion: boletaCreada.direccionEnvio,
          telefono: boletaCreada.telefono,
          indicaciones: boletaCreada.indicaciones,
        });

        if (vaciarCarrito) vaciarCarrito();
        setEstado("aprobado");
      } catch (err) {
        console.error(err);
        setEstado("rechazado");
        setMensajeError(err.message || "Error al validar el pago.");
      }
    };

    procesarRetorno();
  }, [searchParams, vaciarCarrito]);

  if (estado === "procesando") {
    return (
      <div className="container my-5 text-center text-white">
        <div className="spinner-border text-success mb-3" role="status" />
        <h4>Confirmando transacción con Webpay Plus...</h4>
      </div>
    );
  }

  if (estado === "rechazado") {
    return (
      <div className="container my-5 d-flex justify-content-center">
        <div className="card bg-dark text-white p-4 border-danger shadow text-center" style={{ maxWidth: "500px" }}>
          <h3 className="text-danger fw-bold mb-3">Pago No Completado</h3>
          <p className="text-secondary">{mensajeError}</p>
          <button className="btn btn-outline-light mt-3" onClick={() => navigate("/checkout")}>
            Volver al Checkout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container my-5 d-flex justify-content-center">
      <div className="card bg-dark text-white p-4 border-success shadow-lg" style={{ maxWidth: "600px", width: "100%" }}>
        <div className="text-center mb-4 border-bottom border-success pb-3">
          <h2 className="text-success fw-bold">¡Pago Exitoso con Webpay!</h2>
          <p className="text-muted mb-0">Boleta Electrónica N° #{boleta.idOrden} | Cód. Autorización: {boleta.codigoAutorizacion}</p>
          <small className="text-secondary">{boleta.fecha}</small>
        </div>

        <div className="mb-3">
          <strong>Cliente:</strong> {boleta.usuario} <br />
          <strong>Dirección de Envío:</strong> {boleta.direccion} <br />
          <strong>Teléfono:</strong> {boleta.telefono} <br />
          {boleta.indicaciones && (
            <>
              <strong>Indicaciones:</strong> {boleta.indicaciones}
            </>
          )}
        </div>

        <h5 className="border-bottom border-secondary pb-2 mt-4">Detalle de Compra</h5>
        <table className="table table-dark table-sm">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Cant.</th>
              <th className="text-end">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {boleta.items.map((item) => (
              <tr key={item.id}>
                <td>{item.nombre}</td>
                <td>{item.cantidad}</td>
                <td className="text-end">${(item.precio * item.cantidad).toLocaleString("es-CL")}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="text-end mt-3 fs-5 fw-bold text-success">
          Total Pagado (IVA incl.): ${Number(boleta.total).toLocaleString("es-CL")}
        </div>

        <button className="btn btn-outline-danger btn-sm" onClick={() => exportarBoletaPDF(boleta)}>
          📄 Descargar Boleta PDF
        </button>

        <button className="btn btn-outline-light mt-4 w-100" onClick={() => navigate("/")}>
          Volver a la Tienda
        </button>
      </div>
    </div>
  );
}