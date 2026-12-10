import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import Checkout from "./Checkout";
import { CartContext } from "../context/CarritoContext";
import { AuthContext } from "../context/Autenticacion";
import { api } from "../services/api";

vi.mock("../services/api", () => ({
  api: {
    crearPagoWebpay: vi.fn(),
  },
}));

const mockCartContextValue = {
  carrito: [{ id: 1, nombre: "Producto Test", precio: 5000, cantidad: 2 }],
  total: 10000,
  vaciarCarrito: vi.fn(),
};

const mockAuthContextValue = {
  usuario: { id: 1, nombre: "Cliente Test", correo: "cliente@duocuc.cl" },
};

describe("Checkout Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    // Evita advertencia de JSDOM al hacer form.submit() hacia Transbank
    vi.spyOn(HTMLFormElement.prototype, "submit").mockImplementation(() => {});
  });

  const renderCheckout = (cartValue = mockCartContextValue) =>
    render(
      <MemoryRouter>
        <AuthContext.Provider value={mockAuthContextValue}>
          <CartContext.Provider value={cartValue}>
            <Checkout />
          </CartContext.Provider>
        </AuthContext.Provider>
      </MemoryRouter>
    );

  it("Debe renderizar los campos del formulario de envío", () => {
    renderCheckout();

    expect(screen.getByPlaceholderText(/Av. Vicuña Mackenna 4860/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Región/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Comuna/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/12345678/i)).toBeInTheDocument();
  });

  it("Debe actualizar el valor de los inputs al simular la escritura con fireEvent", () => {
    renderCheckout();

    const calleInput = screen.getByPlaceholderText(/Av. Vicuña Mackenna 4860/i);
    const regionSelect = screen.getByLabelText(/Región/i);
    const comunaSelect = screen.getByLabelText(/Comuna/i);
    const telefonoInput = screen.getByPlaceholderText(/12345678/i);

    fireEvent.change(calleInput, { target: { value: "Av. Siempre Viva 742" } });
    fireEvent.change(regionSelect, { target: { value: "Valparaíso" } });
    fireEvent.change(comunaSelect, { target: { value: "Viña del Mar" } });
    fireEvent.change(telefonoInput, { target: { value: "98765432" } });

    expect(calleInput.value).toBe("Av. Siempre Viva 742");
    expect(regionSelect.value).toBe("Valparaíso");
    expect(comunaSelect.value).toBe("Viña del Mar");
    expect(telefonoInput.value).toBe("98765432");
  });

  it("Debe iniciar la transacción en Webpay al hacer clic en Pagar con Webpay", async () => {
    api.crearPagoWebpay.mockResolvedValueOnce({
      url: "https://webpay3gint.transbank.cl/webpayserver/initTransaction",
      token: "token-prueba-webpay-123",
    });

    renderCheckout();

    fireEvent.change(screen.getByPlaceholderText(/Av. Vicuña Mackenna 4860/i), {
      target: { value: "Calle Prueba 123" },
    });
    fireEvent.change(screen.getByLabelText(/Región/i), {
      target: { value: "Región Metropolitana" },
    });
    fireEvent.change(screen.getByLabelText(/Comuna/i), {
      target: { value: "Santiago" },
    });
    fireEvent.change(screen.getByPlaceholderText(/12345678/i), {
      target: { value: "91234567" },
    });

    fireEvent.click(screen.getByRole("button", { name: /pagar con webpay/i }));

    await waitFor(() => {
      expect(api.crearPagoWebpay).toHaveBeenCalledTimes(1);
      expect(api.crearPagoWebpay).toHaveBeenCalledWith(
        10000,
        expect.stringContaining("/checkout/retorno")
      );
      expect(sessionStorage.getItem("ordenPendienteWebpay")).not.toBeNull();
      expect(HTMLFormElement.prototype.submit).toHaveBeenCalledTimes(1);
    });
  });

  it("Debe mostrar mensaje de carrito vacío si no hay ítems", () => {
    const emptyCartValue = { ...mockCartContextValue, carrito: [], total: 0 };
    renderCheckout(emptyCartValue);

    expect(
      screen.getByText(/No tienes productos en tu carrito para procesar el checkout/i)
    ).toBeInTheDocument();
  });
});