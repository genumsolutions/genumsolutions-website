# Ecosystem data moved

The ecosystem data files (inventory, telemetry, schema, migration, rules and
photos) now live in ONE place at the workspace root: `../../ecosystem/`.

This folder keeps only this pointer. Do not add copies here.

- `../../ecosystem/README.md` — index and rules
- `../../ecosystem/01_MASTER_INVENTORY_AND_BOM.csv` — assets and BOM
- `../../ecosystem/04_SUPABASE_MIGRATION.sql` — generated from `supabase/schema.sql`
- `../../ecosystem/13_PROJECT_REGISTRY_AND_MATERIALS.csv` — projects + materials
