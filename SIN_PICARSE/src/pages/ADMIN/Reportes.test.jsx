import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { vi } from "vitest";
import * as XLSX from "xlsx";
import Reportes from "./Reportes";

vi.mock("xlsx", () => ({
  utils: {
    json_to_sheet: vi.fn(() => ({})),
    book_new: vi.fn(() => ({})),
    book_append_sheet: vi.fn(),
  },
  writeFile: vi.fn(),
}));

describe("Reportes Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Debe renderizar la tabla de reportes", () => {
    render(<Reportes />);
    const table = screen.getByRole("table");
    expect(table).toBeInTheDocument();
  });

  it("Debe reflejar datos en la tabla al cargar", () => {
    render(<Reportes />);
    const filas = screen.getAllByRole("row");
    expect(filas.length).toBeGreaterThan(0);
  });

  it("Debe renderizar el título de la sección", () => {
    render(<Reportes />);
    const titulo = screen.getByRole("heading", { name: /reportes del sistema/i });
    expect(titulo).toBeInTheDocument();
  });

  it("Debe generar y descargar el archivo Excel al hacer clic en Exportar a Excel", () => {
    render(<Reportes />);
    const botonExportar = screen.getByRole("button", { name: /exportar a excel/i });
    fireEvent.click(botonExportar);

    expect(XLSX.utils.json_to_sheet).toHaveBeenCalledTimes(2);
    expect(XLSX.utils.book_append_sheet).toHaveBeenCalledTimes(2);
    expect(XLSX.writeFile).toHaveBeenCalledWith(expect.anything(), "Reportes_SinPicarse.xlsx");
  });
});