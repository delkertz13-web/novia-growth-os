-- E2 : métadonnées locales versionnées ; anciennes lignes et identifiants préservés.
alter table opportunities add column smartfill_control jsonb;
alter table sequences add column recovery_control jsonb;
alter table scheduled_jobs drop constraint scheduled_jobs_kind_check;
alter table scheduled_jobs add constraint scheduled_jobs_kind_check check (kind in ('ReminderDue', 'SequenceStepDue', 'SmartFillDue'));
