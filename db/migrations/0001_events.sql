-- Shared event log and projections (2026-12-21).
--
-- One append-only table is the only source of truth: `events`. The tables under it are
-- projections: a cache of the last event per entity, cheap to read, rebuildable by
-- replay. Nothing in `events` is ever updated or deleted; a correction is a new event,
-- and a revert is a new event that carries the old values back.
--
-- Scoping: `scope` names the area an entity belongs to ('personal', 'work', 'portfolio').
-- An entity is (scope, entity_id). Its events are numbered 1..n in `seq`.
--
-- Visibility: every table carries visibility, 'private' by default. Public pages read
-- only rows with visibility = 'public', through lib/gtm/public.ts.
--
-- Apply: psql "$DATABASE_URL" -f db/migrations/0001_events.sql
-- Idempotent: safe to apply twice.

-- ---------------------------------------------------------------- event log

create table if not exists events (
  id         bigserial primary key,
  scope      text not null,
  entity_type text not null default 'task',
  entity_id  text not null,
  seq        integer not null,
  at         timestamptz not null default now(),
  actor      text not null,
  type       text not null,
  payload    jsonb not null default '{}'::jsonb,
  note       text,
  caused_by  bigint references events(id),
  visibility text not null default 'private',
  constraint events_entity_seq_uq unique (scope, entity_type, entity_id, seq),
  constraint events_seq_chk check (seq >= 1),
  constraint events_visibility_chk check (visibility in ('private', 'public')),
  constraint events_payload_object_chk check (jsonb_typeof(payload) = 'object')
);

-- An install that ran an earlier version of this file gets the column and the wider key
-- here. An entity is (scope, entity_type, entity_id): a run and a task may share an id
-- without sharing a history, and adding a seventh type does not renumber anyone's events.
alter table events add column if not exists entity_type text not null default 'task';
alter table events drop constraint if exists events_entity_seq_uq;
alter table events add constraint events_entity_seq_uq unique (scope, entity_type, entity_id, seq);

drop index if exists events_entity_idx;
create index if not exists events_entity_idx on events (scope, entity_type, entity_id, seq);
create index if not exists events_at_idx on events (at desc);
create index if not exists events_actor_idx on events (actor, at desc);
create index if not exists events_type_idx on events (scope, type, at desc);

-- Append-only, enforced by the database rather than trusted to callers.
create or replace function events_no_change() returns trigger
language plpgsql as $$
begin
  raise exception 'events is append-only: % is not allowed', tg_op;
end;
$$;

drop trigger if exists events_append_only on events;
create trigger events_append_only
  before update or delete on events
  for each row execute function events_no_change();

-- Replay: the state of an entity after its events up to `upto_seq` (all events when
-- null). The last event that mentions a field wins. This is the whole versioning
-- model: a past version is a replay, never a stored copy.
drop function if exists entity_state(text, text, integer);

create or replace function entity_state(p_entity_type text, p_scope text, p_entity_id text, p_upto_seq integer default null)
returns jsonb
language sql stable as $$
  with ev as (
    select e.seq, e.payload, e.visibility
    from events e
    where e.scope = p_scope
      and e.entity_type = p_entity_type
      and e.entity_id = p_entity_id
      and (p_upto_seq is null or e.seq <= p_upto_seq)
  ),
  fields as (
    select jsonb_object_agg(field, value) as state
    from (
      select distinct on (kv.key) kv.key as field, kv.value
      from ev
      cross join lateral jsonb_each(ev.payload) kv
      order by kv.key, ev.seq desc
    ) latest
  )
  select case
    when not exists (select 1 from ev) then '{}'::jsonb
    else coalesce((select state from fields), '{}'::jsonb)
         -- visibility lives on the event's own column, not in its payload, so the
         -- latest event's column value is what a replay sees
         || jsonb_build_object('visibility', (select visibility from ev order by seq desc limit 1))
  end;
$$;

-- ---------------------------------------------------------------- projections

create table if not exists tasks (
  scope          text not null default 'personal',
  id             text not null,
  title          text not null,
  lane           text not null,
  status         text not null,
  owner          text not null,
  blocked_reason text,
  created_by     text not null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  seq            integer not null default 1,
  visibility     text not null default 'private',
  primary key (scope, id),
  constraint tasks_status_chk check (status in ('todo', 'doing', 'blocked', 'waiting', 'done')),
  constraint tasks_owner_chk check (owner in ('instinct', 'vaibhav')),
  constraint tasks_visibility_chk check (visibility in ('private', 'public'))
);
create index if not exists tasks_status_idx on tasks (status, updated_at desc);

-- content_items holds things written for publication: a post, a note, a piece of
-- writing. It is the one projection a public page may read, and only rows marked public.
create table if not exists content_items (
  scope      text not null default 'personal',
  id         text not null,
  kind       text not null default 'post',
  platform   text,
  status     text not null default 'draft',
  topic      text,
  title      text not null,
  body       text,
  url        text,
  path       text,
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  seq        integer not null default 1,
  visibility text not null default 'private',
  primary key (scope, id),
  constraint content_items_visibility_chk check (visibility in ('private', 'public'))
);
create index if not exists content_items_public_idx on content_items (visibility, kind, updated_at desc);

create table if not exists runs (
  scope       text not null default 'personal',
  id          text not null,
  lane        text not null,
  -- the task this run is working on, when it has one
  task_id     text,
  started_at  timestamptz,
  finished_at timestamptz,
  outcome     text,
  findings    integer,
  ref         text,
  created_by  text not null,
  updated_at  timestamptz not null default now(),
  seq         integer not null default 1,
  visibility  text not null default 'private',
  primary key (scope, id),
  constraint runs_outcome_chk check (outcome is null or outcome in ('ok', 'quiet', 'findings', 'failed', 'skipped')),
  constraint runs_visibility_chk check (visibility in ('private', 'public'))
);

-- databases created before runs.task_id existed
alter table runs add column if not exists task_id text;

create table if not exists approvals (
  scope        text not null default 'personal',
  id           text not null,
  subject      text not null,
  requested_by text not null,
  requested_at timestamptz not null default now(),
  decided_by   text,
  decided_at   timestamptz,
  decision     text not null default 'pending',
  note         text,
  created_by   text not null,
  updated_at   timestamptz not null default now(),
  seq          integer not null default 1,
  visibility   text not null default 'private',
  primary key (scope, id),
  constraint approvals_decision_chk check (decision in ('pending', 'approved', 'rejected', 'withdrawn')),
  constraint approvals_visibility_chk check (visibility in ('private', 'public'))
);

create table if not exists people (
  scope        text not null default 'personal',
  id           text not null,
  name         text not null,
  handle       text,
  relationship text,
  last_touch   date,
  note         text,
  created_by   text not null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  seq          integer not null default 1,
  visibility   text not null default 'private',
  primary key (scope, id),
  constraint people_visibility_chk check (visibility in ('private', 'public'))
);

create table if not exists metrics (
  scope      text not null default 'personal',
  id         text not null,
  metric     text not null,
  value      numeric not null,
  as_of      date not null,
  source     text,
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  seq        integer not null default 1,
  visibility text not null default 'private',
  primary key (scope, id),
  constraint metrics_visibility_chk check (visibility in ('private', 'public'))
);
create index if not exists metrics_public_idx on metrics (visibility, as_of desc);

-- ---------------------------------------------------------------- meta

-- The fleet itself. One row per agent, written by the same path as everything else, so a
-- change of task is an event like any other and the floor reads current state, not a copy.
create table if not exists agents (
  scope      text not null default 'personal',
  id         text not null,
  name       text not null,
  zone       text not null,
  state      text not null default 'idle',
  task       text,
  lane       text,
  since      timestamptz,
  last_event text,
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  seq        integer not null default 1,
  visibility text not null default 'private',
  primary key (scope, id),
  constraint agents_state_chk check (state in ('working', 'waiting', 'blocked', 'idle', 'done')),
  constraint agents_zone_chk check (zone in ('research', 'content', 'build', 'ops')),
  constraint agents_visibility_chk check (visibility in ('private', 'public'))
);

create table if not exists meta (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

insert into meta (key, value) values ('schema_version', '1'::jsonb) on conflict (key) do nothing;
insert into meta (key, value) values ('last_looked_at', 'null'::jsonb) on conflict (key) do nothing;
insert into meta (key, value) values ('last_looked_by', 'null'::jsonb) on conflict (key) do nothing;

-- ---------------------------------------------------------------- entity types

-- The registration map. Adding an entity type is: a projection table, one row here, and a
-- page. The table name and the column list are the whole allowlist: entity_apply() quotes
-- identifiers from this row and passes every value as a parameter, so nothing a caller
-- writes can end up as SQL. The check constraint keeps table_name to the six real tables.
create table if not exists entity_types (
  entity_type       text primary key,
  table_name        text not null,
  key_column        text not null default 'id',
  columns           text[] not null,
  required          text[] not null default '{}',
  created_by_column text not null default 'created_by',
  created_at_column text,
  constraint entity_types_table_chk check (table_name in
    ('tasks', 'content_items', 'runs', 'approvals', 'people', 'metrics', 'agents'))
);

-- An install that ran an earlier version of this file: the check constraint is replaced,
-- not edited in place.
alter table entity_types drop constraint if exists entity_types_table_chk;
alter table entity_types add constraint entity_types_table_chk check (table_name in
  ('tasks', 'content_items', 'runs', 'approvals', 'people', 'metrics', 'agents'));

insert into entity_types (entity_type, table_name, columns, required, created_at_column) values
  ('task', 'tasks',
   array['title', 'lane', 'status', 'owner', 'blocked_reason'],
   array['title', 'lane', 'status', 'owner'], 'created_at'),
  ('run', 'runs',
   array['lane', 'task_id', 'started_at', 'finished_at', 'outcome', 'findings', 'ref'],
   array['lane'], null),
  ('content_item', 'content_items',
   array['kind', 'platform', 'status', 'topic', 'title', 'body', 'url', 'path'],
   array['title'], 'created_at'),
  ('approval', 'approvals',
   array['subject', 'requested_by', 'requested_at', 'decided_by', 'decided_at', 'decision', 'note'],
   array['subject', 'requested_by'], null),
  ('person', 'people',
   array['name', 'handle', 'relationship', 'last_touch', 'note'],
   array['name'], 'created_at'),
  ('metric', 'metrics',
   array['metric', 'value', 'as_of', 'source'],
   array['metric', 'value', 'as_of'], 'created_at'),
  ('agent', 'agents',
   array['name', 'zone', 'state', 'task', 'lane', 'since', 'last_event'],
   array['name', 'zone'], null)
on conflict (entity_type) do update set
  table_name = excluded.table_name,
  columns = excluded.columns,
  required = excluded.required,
  created_at_column = excluded.created_at_column;

-- ---------------------------------------------------------------- writes

-- entity_apply is the one write path for every entity type. It appends one event per
-- changed field and upserts the projection row in the same transaction, so history and
-- state cannot diverge. A plpgsql function is one transaction, which is what the
-- serverless HTTP driver needs: no read-then-write round trip for the application to make
-- atomic itself.
--
--   p_payload      the fields to change, by their column names. On a new entity it is the
--                  starting state. Unknown keys are refused.
--   p_type         'updated' or 'reverted'; a new entity is always 'created'.
--   p_note         stored on the first changed field; with nothing changed it becomes a
--                  'commented' event.
--   p_expected_seq the version the caller was looking at: stale is refused, missing is
--                  reported as missing.
create or replace function entity_apply(
  p_entity_type text,
  p_scope text,
  p_id text,
  p_actor text,
  p_payload jsonb,
  p_type text default 'updated',
  p_note text default null,
  p_caused_by bigint default null,
  p_expected_seq integer default null
) returns table (seq integer, changed text[])
language plpgsql as $$
declare
  reg entity_types;
  cur jsonb;
  coerced jsonb;
  canon jsonb := '{}'::jsonb;
  exists_row boolean;
  k text;
  before_v text;
  after_v text;
  changes text[] := '{}';
  keys text[] := '{}';
  cols text[] := '{}';
  next_seq integer;
  vis text;
  merged jsonb;
  tbl text;
  sql text;
begin
  select * into reg from entity_types et where et.entity_type = p_entity_type;
  if not found then
    raise exception 'unknown entity type: %', p_entity_type;
  end if;
  if coalesce(btrim(p_actor), '') = '' then
    raise exception 'actor is required';
  end if;
  if coalesce(btrim(p_id), '') = '' then
    raise exception 'id is required';
  end if;
  if p_payload is null or jsonb_typeof(p_payload) <> 'object' then
    raise exception 'changes must be a JSON object';
  end if;

  -- every key must be a column this entity type registers
  for k in select jsonb_object_keys(p_payload) loop
    if k = 'visibility' then continue; end if;
    if not (k = any (reg.columns)) then
      raise exception 'unknown field for %: %', p_entity_type, k;
    end if;
  end loop;

  tbl := reg.table_name;
  execute format(
    'select to_jsonb(t) from (select * from %I where scope = $1 and %I = $2 for update) t',
    tbl, reg.key_column) into cur using p_scope, p_id;
  exists_row := cur is not null;

  if p_expected_seq is not null and exists_row and (cur ->> 'seq')::int <> p_expected_seq then
    raise exception 'stale: the % moved from seq % to seq % since you loaded it',
      p_entity_type, p_expected_seq, (cur ->> 'seq')::int;
  end if;
  if p_expected_seq is not null and not exists_row then
    raise exception 'not found: %/% does not exist', p_scope, p_id;
  end if;

  -- Visibility: the payload may set it; otherwise an existing row keeps what it had and a
  -- new one starts private. Without this, any update that did not mention visibility would
  -- quietly reset it, which is the one field a public page depends on.
  vis := coalesce(p_payload ->> 'visibility', case when exists_row then cur ->> 'visibility' else 'private' end);
  if vis not in ('private', 'public') then
    raise exception 'visibility must be private or public';
  end if;

  if not exists_row then
    foreach k in array reg.required loop
      if coalesce(btrim(p_payload ->> k), '') = '' then
        raise exception '% is required to create a %', k, p_entity_type;
      end if;
    end loop;
  end if;

  -- Coerce the values through the column types once. A timestamp written as
  -- "2026-12-21T09:00:00Z" is stored in the event as the same form the row will hold, so a
  -- replay and the row agree character for character and drift means drift.
  execute format('select to_jsonb(jsonb_populate_record(null::%I, $1))', tbl) into coerced using p_payload;
  for k in select jsonb_object_keys(p_payload) loop
    canon := canon || jsonb_build_object(k, coalesce(coerced -> k, 'null'::jsonb));
  end loop;

  if exists_row then
    for k in select jsonb_object_keys(canon) loop
      if k = 'visibility' then
        before_v := cur ->> 'visibility';
        after_v := vis;
      else
        before_v := cur ->> k;
        after_v := canon ->> k;
      end if;
      if before_v is distinct from after_v then
        next_seq := coalesce((select max(e.seq) from events e
                           where e.scope = p_scope and e.entity_type = p_entity_type and e.entity_id = p_id), 0) + 1;
        insert into events (scope, entity_type, entity_id, seq, actor, type, payload, note, caused_by, visibility)
        values (p_scope, p_entity_type, p_id, next_seq, p_actor, p_type, jsonb_build_object(k, canon -> k),
                case when coalesce(array_length(changes, 1), 0) = 0 then p_note else null end, p_caused_by, vis);
        changes := changes || k;
      end if;
    end loop;
  else
    next_seq := 1;
    insert into events (scope, entity_type, entity_id, seq, actor, type, payload, note, caused_by, visibility)
    values (p_scope, p_entity_type, p_id, 1, p_actor, 'created', canon - 'visibility', p_note, p_caused_by, vis);
    changes := array['created']::text[];
  end if;

  if coalesce(array_length(changes, 1), 0) = 0 then
    if p_note is null then
      return query select coalesce((cur ->> 'seq')::int, 0), changes;
      return;
    end if;
    next_seq := coalesce((select max(e.seq) from events e
                           where e.scope = p_scope and e.entity_type = p_entity_type and e.entity_id = p_id), 0) + 1;
    insert into events (scope, entity_type, entity_id, seq, actor, type, payload, note, caused_by, visibility)
    values (p_scope, p_entity_type, p_id, next_seq, p_actor, 'commented', '{}'::jsonb, p_note, p_caused_by, vis);
    changes := array['note']::text[];
    execute format('update %I set seq = $3, updated_at = now() where scope = $1 and %I = $2', tbl, reg.key_column)
      using p_scope, p_id, next_seq;
    return query select next_seq, changes;
    return;
  end if;

  for k in select jsonb_object_keys(p_payload) loop
    if k <> 'visibility' and k = any (reg.columns) then
      keys := keys || k;
    end if;
  end loop;

  merged := p_payload
    || jsonb_build_object('scope', p_scope, reg.key_column, p_id, reg.created_by_column, p_actor)
    || jsonb_build_object('seq', next_seq, 'visibility', vis, 'updated_at', to_jsonb(now()));

  if exists_row then
    sql := format(
      'update %I t set %s from jsonb_populate_record(null::%I, $1) r where t.scope = $2 and t.%I = $3',
      tbl,
      (select string_agg(format('%1$I = r.%1$I', c), ', ') from unnest(keys || array['visibility', 'seq', 'updated_at']) as c),
      tbl, reg.key_column);
    execute sql using merged, p_scope, p_id;
  else
    cols := array['scope', reg.key_column, reg.created_by_column, 'seq', 'visibility', 'updated_at'] || keys;
    if reg.created_at_column is not null then
      cols := cols || reg.created_at_column;
      merged := merged || jsonb_build_object(reg.created_at_column, to_jsonb(now()));
    end if;
    sql := format(
      'insert into %I (%s) select %s from jsonb_populate_record(null::%I, $1) r',
      tbl,
      (select string_agg(quote_ident(c), ', ') from unnest(cols) as c),
      (select string_agg(format('r.%I', c), ', ') from unnest(cols) as c),
      tbl);
    execute sql using merged;
  end if;

  return query select next_seq, changes;
end;
$$;

-- entity_revert puts an entity back to what it was after event `to_seq`. It writes a new
-- 'reverted' event, never a delete, so the bad update stays visible next to the correction.
create or replace function entity_revert(
  p_entity_type text,
  p_scope text,
  p_id text,
  p_actor text,
  p_to_seq integer,
  p_note text default null
) returns table (seq integer, changed text[])
language plpgsql as $$
declare
  reg entity_types;
  st jsonb;
  payload jsonb := '{}'::jsonb;
  c text;
begin
  select * into reg from entity_types et where et.entity_type = p_entity_type;
  if not found then
    raise exception 'unknown entity type: %', p_entity_type;
  end if;
  if not exists (select 1 from events e
                 where e.scope = p_scope and e.entity_type = p_entity_type
                   and e.entity_id = p_id and e.seq = p_to_seq) then
    raise exception 'no event % for %/%', p_to_seq, p_scope, p_id;
  end if;
  st := entity_state(p_entity_type, p_scope, p_id, p_to_seq);
  foreach c in array reg.columns loop
    payload := payload || jsonb_build_object(c, st -> c);
  end loop;
  return query select * from entity_apply(p_entity_type, p_scope, p_id, p_actor, payload, 'reverted', p_note);
end;
$$;

-- The task-specific names stay as thin wrappers, so the board keeps calling what it called.
create or replace function task_apply(
  p_scope text,
  p_id text,
  p_actor text,
  p_payload jsonb,
  p_type text default 'updated',
  p_note text default null,
  p_caused_by bigint default null,
  p_expected_seq integer default null
) returns table (seq integer, changed text[])
language sql as $$
  select * from entity_apply('task', p_scope, p_id, p_actor, p_payload, p_type, p_note, p_caused_by, p_expected_seq);
$$;

create or replace function task_revert(
  p_scope text,
  p_id text,
  p_actor text,
  p_to_seq integer,
  p_note text default null
) returns table (seq integer, changed text[])
language sql as $$
  select * from entity_revert('task', p_scope, p_id, p_actor, p_to_seq, p_note);
$$;

-- ---------------------------------------------------------------- drift

-- Replay every row of one projection and compare it with its own events. Reports drift,
-- never corrects it. A null field and an absent field mean the same thing, so both sides
-- are stripped of nulls first; id and scope live in the event columns, not in its payload,
-- and the bookkeeping columns are not state at all.
create or replace function projection_drift(p_table text)
returns table (entity_scope text, entity_id text, problem text)
language plpgsql stable as $$
declare
  q text;
  v_type text;
begin
  select et.entity_type into v_type from entity_types et where et.table_name = p_table;
  if v_type is null then
    raise exception 'projection_drift: % is not a projection table', p_table;
  end if;
  q := format($q$
    select p.scope, p.id,
           'row says ' || jsonb_strip_nulls(to_jsonb(p) - 'seq' - 'created_by' - 'created_at' - 'updated_at' - 'id' - 'scope')::text
           || ', events say ' || jsonb_strip_nulls(entity_state($1, p.scope, p.id))::text
    from %I p
    where jsonb_strip_nulls(to_jsonb(p) - 'seq' - 'created_by' - 'created_at' - 'updated_at' - 'id' - 'scope')
          is distinct from jsonb_strip_nulls(entity_state($1, p.scope, p.id))
  $q$, p_table);
  return query execute q using v_type;
end;
$$;
