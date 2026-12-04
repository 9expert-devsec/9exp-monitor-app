-- ===========================================================================
-- Round 11 — white plate behind site logos on the TV wall.
--
-- monitored_sites.logo_plate: draw the logo on a near-white plate (#F8FAFD at
--   92 %) instead of the navy slot. Most logos are made for light backgrounds;
--   on navy the dark / blue marks sink (a 50 % white backing over navy is about
--   as bright as the blue logo itself, ≈ 1.1 : 1). Default on. While the plate
--   is on, logo_mono is ignored when rendering (white on white).
-- ===========================================================================

alter table public.monitored_sites
  add column if not exists logo_plate boolean not null default true;

notify pgrst, 'reload schema';
