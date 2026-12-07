/* @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { useForm } from "react-hook-form"
import { afterEach, describe, expect, it } from "vitest"
import { ControlledSelect } from "./controlled-select"

function SelectForm({ portalTarget }: { portalTarget?: "local" | "body" }) {
  const form = useForm<{ accountId: string }>({
    defaultValues: { accountId: "" },
  })

  return (
    <form>
      <ControlledSelect
        control={form.control}
        name="accountId"
        label="Conta"
        options={[{ value: "account-1", label: "Carteira" }]}
        portalTarget={portalTarget}
      />
    </form>
  )
}

describe("ControlledSelect", () => {
  afterEach(cleanup)

  it("mounts the menu in the body by default", () => {
    render(<SelectForm />)
    const trigger = screen.getByRole("combobox", { name: "Conta" })

    fireEvent.click(trigger)

    const option = screen.getByRole("option", { name: "Carteira" })
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    expect(trigger.closest(".relative")?.contains(option)).toBe(false)
  })

  it("can mount the menu in the local container explicitly", () => {
    render(<SelectForm portalTarget="local" />)
    const trigger = screen.getByRole("combobox", { name: "Conta" })

    fireEvent.click(trigger)

    const option = screen.getByRole("option", { name: "Carteira" })
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    expect(trigger.closest(".relative")?.contains(option)).toBe(true)
  })
})
