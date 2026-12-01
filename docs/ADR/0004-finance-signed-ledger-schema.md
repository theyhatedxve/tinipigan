# ADR-0004: Signed Ledger Journal, Reversal Semantics, and Envelope Projection Rules

**Date:** 2026-12-01  
**Status:** Accepted  
**Related:** `TECHNICAL_PLAN.md` `P2-01`, `SYSTEM_DESIGN.md` (§4.4, §4.7, §4.8, §5.3), `SRS.md` (`BR-07`–`BR-10`), `CODING_PRINCIPLES.md` §6.1

## Context

Before implementing Phase 2 Finance, `SYSTEM_DESIGN.md` §4.4 and `CODING_PRINCIPLES.md` §6.1 require an explicit design sign-off on:
1. Adopting `ledger_entries` alongside `financial_transactions` for double-entry account movement.
2. Representing immutable corrections/reversals (`BR-09`) in `transaction_splits` without mutating historical postings.
3. Computing Available-to-Budget (`BR-08`) and period rollover / deficit carry-forward (`BR-07`) without creating phantom funds.

## Decisions

1. **Signed Account Journal (`ledger_entries`):**
   - `financial_transactions` stores the immutable user-facing transaction header (`amount_minor > 0`, `UNIQUE (idempotency_key)`).
   - `ledger_entries` stores signed account movements (`signed_amount_minor != 0`, `UNIQUE (transaction_id, account_id)`).
   - Income posts `+amount_minor` to destination account; expense posts `-amount_minor` to source account; transfer posts `-amount_minor` on `account_id` and `+amount_minor` on `counterparty_account_id` (net sum `0`, same currency).
   - Account balance is always derived:
     `opening_balance_minor + SUM(ledger_entries.signed_amount_minor)` across `posted`, non-deleted transactions.

2. **Immutable Reversals & Signed Splits (`BR-09`):**
   - Posted financial transactions and ledger entries are never overwritten in place.
   - Corrections/voids create a compensating `posted` transaction (`source_kind = 'reversal'`, `source_ref = original_transaction_id`) with negated `ledger_entries.signed_amount_minor` and negated `transaction_splits.amount_minor` (`CHECK (amount_minor != 0)`).
   - Normal income/expense splits must be positive and sum to `+amount_minor`; reversal splits must be negative and sum to `-amount_minor`. Envelope spent (`SUM(transaction_splits.amount_minor)` for posted expense transactions) therefore nets out reversals automatically.

3. **Budget-Eligible Accounts & Phantom-Cash Guard (`BR-08`):**
   - `financial_accounts` includes `include_in_budget INTEGER NOT NULL DEFAULT 1 CHECK (include_in_budget IN (0, 1))`.
   - Available-to-Budget per currency equals `SUM(eligible account balances) - SUM(MAX(0, envelope_available_minor))`. Flooring each envelope's reserved commitment at `0` prevents an already-posted overspent envelope (whose cash outflow already lowered the account balance) from inflating unallocated cash.

4. **Idempotent Rollover & Deficit Carry-Forward (`BR-07`):**
   - `envelope_periods` enforces `UNIQUE (envelope_id, budget_period_id)` and stores signed `opening_rollover_minor`.
   - Closing an envelope with positive remainder carries `+remainder` into the next period's `opening_rollover_minor`; closing with a negative balance carries `-deficit` visibly so overspending is never silently reset.
