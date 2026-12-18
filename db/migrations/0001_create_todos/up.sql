create table todos (
  id text primary key not null,
  title text not null check (length(trim(title)) > 0),
  completed integer not null default 0 check (completed in (0, 1)),
  created_at integer not null
);

create index todos_created_at_idx on todos (created_at);
