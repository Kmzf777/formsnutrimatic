create table if not exists anamnesis_responses (
  id uuid default gen_random_uuid() primary key,
  template_id uuid references anamnesis_templates(id) not null,
  answers jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table anamnesis_responses enable row level security;

-- Policy: Anyone can insert (since it's a public form)
create policy "Anyone can insert responses"
  on anamnesis_responses for insert
  with check (true);
