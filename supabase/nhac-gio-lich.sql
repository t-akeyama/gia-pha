-- Lịch tự gửi email nhắc giỗ: mỗi ngày lúc 00:00 giờ UTC = 7 giờ sáng giờ Việt Nam.
-- Chạy MỘT LẦN trong Supabase → SQL Editor, SAU KHI đã tạo Edge Function "nhac-gio".
-- Chạy lại cũng không sao (lịch cũ được thay bằng lịch mới).
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

select cron.unschedule(jobid) from cron.job where jobname = 'nhac-gio';
select cron.schedule('nhac-gio', '0 0 * * *', $$
  select net.http_post(
    url := 'https://spelewnzdjqgbsdvycyr.supabase.co/functions/v1/nhac-gio',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
$$);

-- Xem lịch đã tạo:            select * from cron.job;
-- Xem kết quả các lần chạy:   select * from net._http_response order by created desc limit 5;
-- Tắt hẳn việc tự gửi:        select cron.unschedule('nhac-gio');
