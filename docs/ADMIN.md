# Website admin panel — current surface (2026-12-29)

This is the single current admin reference. The older `ADMIN_COHERENCE.md`,
`ADMIN_UI_BLUEPRINT.md`, `WEBSITE_ADMIN_COMPLETE.md`,
`APP_WEBSITE_UI_COMPARISON.md` and `ADMIN_REDESIGN_PLAN.md` are stale and
keep old tab names (including a deleted Logs tab). Read this file instead.

## Top tabs (9)

Dashboard, Orders, Electronic Products, 3D Products, Projects, Content,
Learning, Users, Settings.

Each tab carries one short hint shown under the tab strip on both clients
(website and apps). The hint map lives in `components/admin/admin-types.ts`
(`TAB_HINTS`) and is mirrored in each app at `src/config/adminTabs.ts`.

## Sub-tabs

- Dashboard: Overview + Activity (website stacks them on one page).
- Orders: Orders, Finance.
- Electronic Products: one catalog panel.
- 3D Products: Catalog + Categories, Pricing, Costs, Promotions, Services,
  Gallery, Requests, Reports.
- Projects: Project packages, Car modes, Project categories.
- Content: Services, Pricing, Settings, Journal, Categories, Tags, Home copy.
- Learning: training programs, pilot costs, curriculum, project catalog.
- Users: Users, Messages, Robot Profiles, Activity, Profile Entries,
  Crash Reports, Danger Zone.
- Settings: 3 sub-tabs.

## Notes

- Newsletter subscribers are managed in the website Messages panel only.
- Apps share the same 8,128-line `AdminScreen.tsx` copy in all 3 repos.
- Remote shows 5 top tabs: Dashboard, Users, Projects, Electronic Products,
  Learning (fleet-first order). Pro and Shop show all 9.
