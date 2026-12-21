-- Mitglieder eines Studios zahlen selbst (Ken, 20.12.2026): CHF 29 nach 7 Tagen.
-- NACH 20261127133559 ausführen und VOR dem Deploy mit PULSE_STUDIO_ENABLED=true. Wiederholbar.
-- studio_id:       Studio im Dashboard (mandanten.id) — Leser: Preisprüfung, Import je Studio
-- studio_kunde_id: vom Trainer vorab angelegter Kunde — Leser: Import im Dashboard
-- Leer heisst: Direktkunde wie bisher. Bestehende Zeilen bleiben unverändert.
alter table public.pulse_trials add column if not exists studio_id uuid;
alter table public.pulse_trials add column if not exists studio_name text;
alter table public.pulse_trials add column if not exists studio_kunde_id uuid;
alter table public.pulse_coaching_customers add column if not exists studio_id uuid;
alter table public.pulse_coaching_customers add column if not exists studio_kunde_id uuid;
create index if not exists pulse_customers_studio on public.pulse_coaching_customers(studio_id) where studio_id is not null;

create or replace function public.pulse_register_trial(p_id uuid, p_session text, p_customer text, p_payment_method text)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare t public.pulse_trials%rowtype; kunde uuid;
begin
 select * into t from public.pulse_trials where id=p_id and stripe_checkout_session_id=p_session for update;
 if not found then raise exception 'Testanmeldung fehlt'; end if;
 if t.status='cancelled' then return null; end if;
 if t.customer_id is not null then
  if t.stripe_customer_id<>p_customer or t.stripe_payment_method_id<>p_payment_method then raise exception 'Zuordnung stimmt nicht'; end if;
  return t.customer_id;
 end if;
 if t.status<>'awaiting_setup' or t.encrypted_answers is null then raise exception 'Testanmeldung nicht offen'; end if;
 -- Serialisiert auch zwei gleichzeitig abgeschlossene Checkout-Sitzungen derselben Person.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(t.tenant_id::text||t.mode||lower(t.email),0));
 if exists(select 1 from public.pulse_trials where tenant_id=t.tenant_id and mode=t.mode and lower(email)=lower(t.email) and customer_id is not null) then
  raise exception 'Gratis-Test bereits registriert';
 end if;
 insert into public.pulse_coaching_customers
 (tenant_id,email,stripe_checkout_session_id,stripe_customer_id,stripe_subscription_id,encryption_context_id,encrypted_answers,consent_version,studio_id,studio_kunde_id)
 values(t.tenant_id,t.email,p_session,p_customer,null,t.id,t.encrypted_answers,t.consent_version,t.studio_id,t.studio_kunde_id)
 returning id into kunde;
 update public.pulse_trials set customer_id=kunde,stripe_customer_id=p_customer,stripe_payment_method_id=p_payment_method,
  status='awaiting_access',encrypted_answers=null,attempt_fingerprint=null where id=p_id;
 return kunde;
end; $$;

revoke all on function public.pulse_register_trial(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.pulse_register_trial(uuid,text,text,text) to service_role;
