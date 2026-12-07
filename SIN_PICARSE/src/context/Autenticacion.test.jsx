import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { useContext } from "react";
import { vi } from "vitest";
import { AuthProvider, AuthContext } from "./Autenticacion";
import { api } from "../services/api";

vi.mock("../services/api", () => ({
  api: {
    login: vi.fn(),
    registro: vi.fn(),
    obtenerPerfilUsuario: vi.fn(),
  },
}));

function ComponentePruebaGoogle() {
  const { usuario, loginWithGoogle } = useContext(AuthContext);
  return (
    <div>
      <button
        onClick={() =>
          loginWithGoogle({
            email: "estudiante@gmail.com",
            name: "Estudiante Google",
            picture: "https://ejemplo.com/foto.jpg",
          })
        }
      >
        Probar Google
      </button>
      {usuario && <span data-testid="usuario-google">{usuario.nombre} - {usuario.provider}</span>}
    </div>
  );
}

describe("AuthContext - Autenticación con Google (AuthGoogle)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    vi.spyOn(window, "alert").mockImplementation(() => {});
  });

  it("Debe autenticar con Google, guardar el token JWT y actualizar el estado del usuario", async () => {
    api.login.mockResolvedValueOnce({
      id: 10,
      nombre: "Estudiante Google",
      correo: "estudiante@gmail.com",
      rol: "CLIENTE",
      token: "jwt-google-token-123",
    });
    api.obtenerPerfilUsuario.mockResolvedValueOnce({
      calle: "Av. La Florida 123",
      comuna: "La Florida",
    });

    render(
      <AuthProvider>
        <ComponentePruebaGoogle />
      </AuthProvider>
    );

    fireEvent.click(screen.getByText("Probar Google"));

    await waitFor(() => {
      expect(screen.getByTestId("usuario-google")).toHaveTextContent("Estudiante Google - google");
    });

    expect(localStorage.getItem("token")).toBe("jwt-google-token-123");
    expect(localStorage.getItem("isLoggedIn")).toBe("true");
  });
});