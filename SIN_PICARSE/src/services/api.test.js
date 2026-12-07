import { describe, it, expect, vi, beforeEach } from "vitest";
import { api } from "./api";

describe("Servicio API - Conexión y Respuestas con Backend Spring Boot", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    global.fetch = vi.fn();
  });

  it("Debe conectarse a GET /productos y retornar los datos del backend", async () => {
    const mockProductos = [
      { id: 1, nombre: "Catan", precio: 34500, stock: 10 },
      { id: 2, nombre: "Dixit", precio: 29900, stock: 5 },
    ];

    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => mockProductos,
    });

    const resultado = await api.getProductos();

    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:8080/api/v1/productos",
      expect.objectContaining({
        headers: expect.objectContaining({
          "Content-Type": "application/json",
        }),
      })
    );
    expect(resultado).toEqual(mockProductos);
  });

  it("Debe inyectar el token JWT en Authorization Bearer al llamar rutas protegidas", async () => {
    localStorage.setItem("token", "token-jwt-admin-999");

    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ id: 15, nombre: "Carcassonne", precio: 28000 }),
    });

    await api.crearProducto({ nombre: "Carcassonne", precio: 28000, stock: 8 });

    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:8080/api/v1/productos",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer token-jwt-admin-999",
        }),
      })
    );
  });

  it("Debe lanzar el mensaje de error cuando el backend responde con error HTTP", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 403,
      json: async () => ({ error: "Acceso denegado: solo administradores" }),
    });

    await expect(api.eliminarProducto(1)).rejects.toThrow("Acceso denegado: solo administradores");
  });
});