-- Crée la ligne profiles à chaque nouveau compte.
-- security definer : le trigger écrit malgré la RLS.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Met à jour updated_at à chaque modification
create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

create trigger matchs_updated_at
  before update on public.matchs
  for each row execute procedure public.set_updated_at();

create trigger stats_updated_at
  before update on public.stats
  for each row execute procedure public.set_updated_at();
