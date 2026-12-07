# Vocabulário de investimentos
> Tipos financeiros, instrumentos e posições da investments-foundation

Entry: `packages/domain/src/accounts/financial-account-profile.ts:FinancialAccountProfile` e `packages/domain/src/investments/instruments/investment-instrument.ts:InvestmentInstrument`

Tipos de conta:
- `BANK_ACCOUNT`, `PAYMENT_ACCOUNT`, `CASH`, `INVESTMENT_ACCOUNT`, `OTHER_ASSET` → `ASSET` contábil.
- `CREDIT_CARD`, `OTHER_LIABILITY` → `LIABILITY` contábil.
- Disponível: somente contas ativas `BANK_ACCOUNT`, `PAYMENT_ACCOUNT` e `CASH`.
- `OTHER_ASSET` é o tipo exibido como “Ativo”: patrimônio fora do dinheiro disponível; não implica cadastro incompleto.
- `INVESTMENT_ACCOUNT` representa a carteira/custódia; pode ter conta padrão de liquidação, mas mantém o mesmo LedgerAccountId.

Instrumento:
- Produto independente da custódia: tipo, moeda, emissor e identificadores opcionais.
- Tipos derivam classe normativa (`FIXED_INCOME`, `EQUITY`, `FUND`, `PENSION`, `STRUCTURED`, `CRYPTO`, `OTHER`).
- Não é posição nem conta. Uma posição liga um instrumento a uma carteira e registra alocação, custo, quantidade, termos e operações.
- `packages/domain/src/investments/instruments/investment-instrument.ts:InvestmentInstrument.create()` exige moeda igual à do livro; identificadores são normalizados.

Updated: 2026-10-05
