import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { vi } from "vitest";
import * as XLSX from "xlsx";
import Ordenes, { generarExcelOrdenes } from "./Ordenes";
import { api } from "../../services/api";

vi.mock("xlsx", () => ({
  utils: {
    json_to_sheet: vi.fn(() => ({})),
    book_new: vi.fn(() => ({})),
    book_append_sheet: vi.fn(),
  },
  writeFile: vi.fn(),
}));

vi.mock("../../services/api", () => ({
  api: {
    getBoletas: vi.fn(),
  },
}));

describe("Ordenes - Exportación a Excel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Debe generar y descargar el archivo Excel al hacer clic en Exportar a Excel", async () => {
    const mockOrdenes = [
      {
        id: 1,
        usuario: { nombre: "Juan Pérez", correo: "juan@duocuc.cl" },
        direccionEnvio: "Av. Vicuña Mackenna 1234",
        telefono: "912345678",
        detalles: [{ producto: { nombre: "Catan" }, cantidad: 2 }],
        total: 69000,
        fecha: "2026-12-07T12:00:00",
      },
    ];

    api.getBoletas.mockResolvedValueOnce(mockOrdenes);

    render(<Ordenes />);

    await waitFor(() => {
      expect(screen.getByText("Juan Pérez")).toBeInTheDocument();
    });

    const btnExportar = screen.getByRole("button", { name: /exportar a excel/i });
    fireEvent.click(btnExportar);

    expect(XLSX.utils.json_to_sheet).toHaveBeenCalledTimes(1);
    expect(XLSX.utils.book_append_sheet).toHaveBeenCalledWith(expect.anything(), expect.anything(), "Ordenes");
    expect(XLSX.writeFile).toHaveBeenCalledWith(expect.anything(), "Ordenes_SinPicarse.xlsx");
  });
});