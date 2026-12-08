<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## External source preservation

- Use `.lovable/migrate-external-project/ledger.json` to track source capabilities and verification separately; incomplete source must not be replaced with invented data or silently dropped functionality.

## Store application boundaries

- Reuse imported TanStack routes and source catalog IDs; preserve target bootstrap and pinned framework versions to keep migration incremental.
- Keep pricing and order persistence in server functions with database idempotency; browsers send product IDs and quantities, never trusted totals.
- Host source media through asset pointers and keep only the resized favicon as a public binary to preserve identity without source-project dependencies.
- Admin panel lives in src/routes/_authenticated/admin.tsx and reads/writes via the browser client; admin-only RLS (has_role) is the security boundary. Sales/segment rules live in src/lib/admin-stats.ts with tests.

- Keep login and registration on distinct public routes sharing AuthForm; this makes registration directly linkable without duplicating authentication handlers.
