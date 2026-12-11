# Cimarro Supabase Setup

## 1. Environment Variables
Add your Supabase credentials to `storefront/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## 2. Apply Migrations
Run the SQL migrations in order using either:
- **Supabase Dashboard** → SQL Editor: paste and run `supabase/migrations/0001_initial_schema.sql`, then `supabase/migrations/0002_seed_catalog.sql`.
- **Supabase CLI**:
  ```bash
  npx supabase link --project-ref <your-project-ref>
  npx supabase db push
  ```

## 3. Client Helpers
- `lib/supabase/client.ts` (`createSupabaseBrowserClient`) — Client Components
- `lib/supabase/server.ts` (`createSupabaseServerClient`, `createSupabaseAdminClient`) — Server Components, Route Handlers, Server Actions
