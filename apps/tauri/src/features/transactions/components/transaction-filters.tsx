import { Button } from "@workspace/ui/components/button"
import { SearchIcon } from "lucide-react"
import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"
import type { TransactionFormOption } from "../hooks/use-transaction-form-options.js"
import type {
  TransactionFilters as TransactionFiltersState,
  TransactionStatusFilter,
  TransactionType,
} from "../transaction-list-model.js"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { ControlledDatePicker } from "../../../components/forms/controlled-date-picker"
import { ControlledSelect } from "../../../components/forms/controlled-select"

const ALL_TRANSACTION_TYPES = [
  "INCOME",
  "EXPENSE",
  "TRANSFER",
  "INVESTMENT",
] as const satisfies readonly TransactionType[]

// eslint-disable-next-line react-refresh/only-export-components
export const emptyTransactionFilters: TransactionFiltersState = {
  from: "",
  to: "",
  search: "",
  types: ALL_TRANSACTION_TYPES,
  accountIds: [],
  categoryIds: [],
  status: "ALL",
}

const typeLabels: ReadonlyArray<{ value: TransactionType; label: string }> = [
  { value: "INCOME", label: "Receita" },
  { value: "EXPENSE", label: "Despesa" },
  { value: "TRANSFER", label: "Transferência" },
  { value: "INVESTMENT", label: "Investimento" },
]

const statusLabels: ReadonlyArray<{
  value: TransactionStatusFilter
  label: string
}> = [
  { value: "ALL", label: "Todos os status" },
  { value: "ACTIVE", label: "Ativa" },
  { value: "EDITED", label: "Editada" },
  { value: "CANCELLED", label: "Cancelada" },
]

type TransactionFiltersProps = {
  readonly filters: TransactionFiltersState
  readonly accounts: readonly TransactionFormOption[]
  readonly categories: readonly TransactionFormOption[]
  readonly onChange: (filters: TransactionFiltersState) => void
  readonly onReset: () => void
}

type TransactionFilterControls = {
  readonly from: string
  readonly to: string
  readonly accountId: string
  readonly categoryId: string
  readonly status: TransactionStatusFilter
}

function toControlValues(
  filters: TransactionFiltersState
): TransactionFilterControls {
  return {
    from: filters.from,
    to: filters.to,
    accountId: filters.accountIds[0] ?? "",
    categoryId: filters.categoryIds[0] ?? "",
    status: filters.status,
  }
}

export function TransactionFilters({
  filters,
  accounts,
  categories,
  onChange,
  onReset,
}: TransactionFiltersProps) {
  const form = useForm<TransactionFilterControls>({
    values: toControlValues(filters),
  })
  const controlValues = useWatch({ control: form.control })

  useEffect(() => {
    const from = controlValues.from ?? ""
    const to = controlValues.to ?? ""
    const accountIds = controlValues.accountId ? [controlValues.accountId] : []
    const categoryIds = controlValues.categoryId
      ? [controlValues.categoryId]
      : []
    const status = controlValues.status ?? "ALL"

    if (
      from !== filters.from ||
      to !== filters.to ||
      accountIds[0] !== filters.accountIds[0] ||
      categoryIds[0] !== filters.categoryIds[0] ||
      status !== filters.status
    ) {
      onChange({ ...filters, from, to, accountIds, categoryIds, status })
    }
  }, [controlValues, filters, onChange])

  const update = (patch: Partial<TransactionFiltersState>) =>
    onChange({ ...filters, ...patch })

  function onChangeSearch(event: React.ChangeEvent<HTMLInputElement>) {
    update({ search: event.currentTarget.value })
  }

  const selectedType = ALL_TRANSACTION_TYPES.every((type) =>
    filters.types.includes(type)
  )
    ? "ALL"
    : filters.types.length === 1
      ? filters.types[0]
      : undefined

  return (
    <section className="flex flex-col gap-2">
      {/* Search */}
      <div className="relative w-full">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Buscar"
          type="search"
          placeholder="Buscar transações..."
          value={filters.search}
          onChange={onChangeSearch}
          className="pl-8"
        />
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <div className="w-full sm:w-44">
          <ControlledDatePicker control={form.control} name="from" label="De" />
        </div>

        <div className="w-full sm:w-44">
          <ControlledDatePicker control={form.control} name="to" label="Até" />
        </div>

        <div className="w-full sm:w-52">
          <ControlledSelect
            control={form.control}
            name="accountId"
            label="Conta"
            placeholder="Todas as contas"
            portalTarget="body"
            options={accounts.map((account) => ({
              value: account.id,
              label: account.name,
            }))}
          />
        </div>

        <div className="w-full sm:w-52">
          <ControlledSelect
            control={form.control}
            name="categoryId"
            label="Categoria"
            placeholder="Todas as categorias"
            portalTarget="body"
            options={categories.map((category) => ({
              value: category.id,
              label: category.name,
            }))}
          />
        </div>

        {/* Type Toggle */}
        <div className="flex max-w-full flex-wrap items-center rounded-lg border border-border p-0.5">
          <button
            type="button"
            onClick={() => update({ types: ALL_TRANSACTION_TYPES })}
            aria-pressed={selectedType === "ALL"}
            className={cn(
              "rounded-md px-3 py-1 text-sm font-medium capitalize transition-colors",
              selectedType === "ALL"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Todos
          </button>
          {typeLabels.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => update({ types: [opt.value] })}
              aria-pressed={selectedType === opt.value}
              className={cn(
                "rounded-md px-3 py-1 text-sm font-medium capitalize transition-colors",
                selectedType === opt.value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-44">
          <ControlledSelect
            control={form.control}
            name="status"
            label="Status"
            portalTarget="body"
            options={statusLabels}
          />
        </div>

        {/* <p role="status" className="text-sm text-muted-foreground">
          O status filtra somente os resultados carregados.
        </p> */}

        <Button
          type="button"
          variant="outline"
          className="w-full sm:w-auto"
          onClick={onReset}
        >
          Limpar filtros
        </Button>
      </div>
    </section>
  )
}
