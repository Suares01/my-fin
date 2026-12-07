/* @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  emptyTransactionFilters,
  TransactionFilters,
} from "./transaction-filters.js"

function renderFilters() {
  const props = {
    filters: emptyTransactionFilters,
    accounts: [{ id: "account-1", name: "Conta corrente" }],
    categories: [{ id: "category-1", name: "Mercado" }],
    onChange: vi.fn(),
    onReset: vi.fn(),
  }
  return { props, ...render(<TransactionFilters {...props} />) }
}

function selectOption(label: string, option: string) {
  fireEvent.click(screen.getByRole("combobox", { name: label }))
  const optionElement = screen.getByRole("option", { name: option })
  fireEvent.pointerDown(optionElement)
  fireEvent.click(optionElement)
}

describe("TransactionFilters", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] })
    vi.setSystemTime(new Date(2026, 8, 8, 12))
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it("emits search input", () => {
    const { props } = renderFilters()
    fireEvent.change(screen.getByLabelText("Buscar"), {
      target: { value: "Mercado" },
    })
    expect(props.onChange).toHaveBeenCalledWith(
      expect.objectContaining({ search: "Mercado" })
    )
  })

  it("emits the start date", () => {
    const { props } = renderFilters()
    fireEvent.click(screen.getByRole("button", { name: "De" }))
    fireEvent.click(
      screen.getByRole("button", {
        name: "quinta-feira, 3 de setembro de 2026",
      })
    )
    expect(props.onChange).toHaveBeenCalledWith(
      expect.objectContaining({ from: "2026-09-03" })
    )
  })

  it("emits the end date", () => {
    const { props } = renderFilters()
    fireEvent.click(screen.getByRole("button", { name: "Até" }))
    fireEvent.click(
      screen.getByRole("button", {
        name: "quarta-feira, 30 de setembro de 2026",
      })
    )
    expect(props.onChange).toHaveBeenCalledWith(
      expect.objectContaining({ to: "2026-09-30" })
    )
  })

  it("emits selected transaction types", () => {
    const { props } = renderFilters()
    fireEvent.click(screen.getByRole("button", { name: "Receita" }))
    expect(props.onChange).toHaveBeenCalledWith(
      expect.objectContaining({ types: ["INCOME"] })
    )
  })

  it("selects Todos by default", () => {
    renderFilters()
    expect(
      screen.getByRole("button", { name: "Todos" }).getAttribute("aria-pressed")
    ).toBe("true")
  })

  it("emits all transaction types when Todos is selected", () => {
    const { props } = renderFilters()
    fireEvent.click(screen.getByRole("button", { name: "Todos" }))
    expect(props.onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        types: ["INCOME", "EXPENSE", "TRANSFER", "INVESTMENT"],
      })
    )
  })

  it("includes investment in the unfiltered type selection", () => {
    expect(emptyTransactionFilters.types).toEqual([
      "INCOME",
      "EXPENSE",
      "TRANSFER",
      "INVESTMENT",
    ])
  })

  it("filters only investment transactions", () => {
    const { props } = renderFilters()
    fireEvent.click(screen.getByRole("button", { name: "Investimento" }))
    expect(props.onChange).toHaveBeenCalledWith(
      expect.objectContaining({ types: ["INVESTMENT"] })
    )
  })

  it("marks the investment filter as selected", () => {
    render(
      <TransactionFilters
        filters={{ ...emptyTransactionFilters, types: ["INVESTMENT"] }}
        accounts={[]}
        categories={[]}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    )
    expect(
      screen
        .getByRole("button", { name: "Investimento" })
        .getAttribute("aria-pressed")
    ).toBe("true")
  })

  it("emits the selected account", () => {
    const { props } = renderFilters()
    selectOption("Conta", "Conta corrente")
    expect(props.onChange).toHaveBeenCalledWith(
      expect.objectContaining({ accountIds: ["account-1"] })
    )
  })

  it("emits the selected category", () => {
    const { props } = renderFilters()
    selectOption("Categoria", "Mercado")
    expect(props.onChange).toHaveBeenCalledWith(
      expect.objectContaining({ categoryIds: ["category-1"] })
    )
  })

  it("opens the category options in the body portal", () => {
    renderFilters()
    const trigger = screen.getByRole("combobox", { name: "Categoria" })

    fireEvent.click(trigger)

    const option = screen.getByRole("option", { name: "Mercado" })
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    expect(trigger.closest(".relative")?.contains(option)).toBe(false)
  })

  it("opens status without changing filters", () => {
    const { props } = renderFilters()
    const trigger = screen.getByRole("combobox", { name: "Status" })

    fireEvent.click(trigger)

    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    expect(props.onChange).not.toHaveBeenCalled()
  })

  it("emits the selected status and keeps the loaded-results note", () => {
    const { props } = renderFilters()
    selectOption("Status", "Cancelada")

    expect(props.onChange).toHaveBeenCalledWith(
      expect.objectContaining({ status: "CANCELLED" })
    )
    expect(screen.getByRole("status").textContent).toContain(
      "somente os resultados carregados"
    )
  })

  it("preserves combined filter state", () => {
    render(
      <TransactionFilters
        filters={{
          ...emptyTransactionFilters,
          search: "Mercado",
          status: "EDITED",
        }}
        accounts={[]}
        categories={[]}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    )
    expect(screen.getByLabelText("Buscar").getAttribute("value")).toBe(
      "Mercado"
    )
    expect(
      screen.getByRole("combobox", { name: "Status" }).textContent
    ).toContain("Editada")
  })

  it("resets every filter through the supplied action", () => {
    const { props } = renderFilters()
    fireEvent.click(screen.getByRole("button", { name: "Limpar filtros" }))
    expect(props.onReset).toHaveBeenCalledTimes(1)
  })

  it("keeps search keyboard accessible", () => {
    renderFilters()
    expect(screen.getByLabelText("Buscar").getAttribute("type")).toBe("search")
  })

  it("uses full-width controls below the small breakpoint", () => {
    renderFilters()
    expect(screen.getByLabelText("Buscar").className).toContain("w-full")
    expect(
      screen.getByRole("button", { name: "Limpar filtros" }).className
    ).toContain("w-full")
  })

  it("renders active-book account and category options", () => {
    renderFilters()
    selectOption("Conta", "Conta corrente")
    expect(
      screen.getByRole("combobox", { name: "Conta" }).textContent
    ).toContain("Conta corrente")
    selectOption("Categoria", "Mercado")
    expect(
      screen.getByRole("combobox", { name: "Categoria" }).textContent
    ).toContain("Mercado")
  })
})
