-- E1 : état des demandes, sans transport externe. Anciennes migrations conservées.
create table prospects (
  business_id text not null,
  id text not null,
  customer_id text not null,
  request_key text not null,
  appointment_id text,
  external_reference text,
  payload jsonb not null,
  primary key (business_id, id),
  unique (business_id, request_key),
  unique (business_id, appointment_id),
  unique (business_id, external_reference),
  foreign key (business_id, customer_id) references customers(business_id,id),
  foreign key (business_id, appointment_id) references appointments(business_id,id),
  check (payload->>'businessId' = business_id and payload->>'id' = id and payload->>'customerId' = customer_id)
);
create table prospect_capture_keys (
  business_id text not null,
  key text not null,
  prospect_id text not null,
  primary key (business_id,key),
  foreign key (business_id,prospect_id) references prospects(business_id,id)
);
do $$ declare t text; begin
  foreach t in array array['prospects','prospect_capture_keys'] loop
    execute format('alter table %I enable row level security',t);
    execute format('alter table %I force row level security',t);
    execute format('create policy business_isolation on %I using (business_id = current_setting(''novia.business_id'', true)) with check (business_id = current_setting(''novia.business_id'', true))',t);
    execute format('grant select,insert,update on %I to novia_app',t);
  end loop;
end $$;
alter table message_templates drop constraint message_templates_template_key_check;
alter table message_templates add constraint message_templates_template_key_check check (template_key in ('W01.followup','W02.confirmation','W02.reschedule','W02.reminder','W03.recovery','W04.recovery'));
