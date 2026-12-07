import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import Perfil from "./Perfil";
import { AuthContext } from "../../context/Autenticacion";

const mockAuthContext = {
  usuario: {
    id: 1,
    nombre: "Administrador SinPicarse",
    correo: "admin@duocuc.cl",
    rol: "admin",
  },
  actualizarUsuarioLocal: vi.fn(),
};

describe("Perfil Component", () => {
  const renderPerfil = () =>
    render(
      <MemoryRouter>
        <AuthContext.Provider value={mockAuthContext}>
          <Perfil />
        </AuthContext.Provider>
      </MemoryRouter>
    );

  it("Debe renderizar los campos de nombre, correo y contraseña", () => {
    const { container } = renderPerfil();

    const nombreInput = container.querySelector('input[type="text"]');
    const correoInput = container.querySelector('input[type="email"]');
    const passInput = container.querySelector('input[type="password"]');

    expect(nombreInput).toBeInTheDocument();
    expect(correoInput).toBeInTheDocument();
    expect(passInput).toBeInTheDocument();
  });

  it("Debe actualizar el valor de los inputs al escribir", () => {
    const { container } = renderPerfil();

    const nombreInput = container.querySelector('input[type="text"]');
    const correoInput = container.querySelector('input[type="email"]');
    const passInput = container.querySelector('input[type="password"]');

    fireEvent.change(nombreInput, { target: { value: "Admin Actualizado" } });
    expect(nombreInput.value).toBe("Admin Actualizado");

    fireEvent.change(correoInput, { target: { value: "admin@nuevo.com" } });
    expect(correoInput.value).toBe("admin@nuevo.com");

    fireEvent.change(passInput, { target: { value: "NuevaPass123" } });
    expect(passInput.value).toBe("NuevaPass123");
  });

  it("Debe tener un botón de envío para guardar cambios", () => {
    renderPerfil();
    const buttonGuardar = screen.getByRole("button", { name: /guardar cambios/i });
    expect(buttonGuardar).toBeInTheDocument();
    expect(buttonGuardar).toHaveAttribute("type", "submit");
  });
});