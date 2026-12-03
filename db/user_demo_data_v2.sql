create or replace function init_user_demo_data()
returns trigger
language plpgsql
as $$
begin
  insert into friendships (user_id, friend_id, status)
  select new.id, u.id, 'принята'
  from users u
  where u.id <> new.id
  order by (u.id * 7 + new.id * 13) % 97
  limit 3 + (new.id % 3)
  on conflict do nothing;

  insert into collection_items (user_id, version_id, status)
  select new.id,
         g.id,
         case (g.id + new.id) % 3
           when 0 then 'есть дома'
           when 1 then 'у друга'
           else 'хочу купить'
         end
  from game_versions g
  order by (g.id * 11 + new.id * 5) % 101
  limit 2 + (new.id % 3)
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists trg_init_user_demo_data on users;
create trigger trg_init_user_demo_data
after insert on users
for each row
execute function init_user_demo_data();

delete from friendships;
delete from collection_items;

insert into friendships (user_id, friend_id, status)
select u.id, f.id, 'принята'
from users u
join lateral (
  select u2.id
  from users u2
  where u2.id <> u.id
  order by (u2.id * 7 + u.id * 13) % 97
  limit 3 + (u.id % 3)
) f on true
on conflict do nothing;

insert into collection_items (user_id, version_id, status)
select u.id, c.id, c.status
from users u
join lateral (
  select g.id,
         case (g.id + u.id) % 3
           when 0 then 'есть дома'
           when 1 then 'у друга'
           else 'хочу купить'
         end as status
  from game_versions g
  order by (g.id * 11 + u.id * 5) % 101
  limit 2 + (u.id % 3)
) c on true
on conflict do nothing;

select u.id,
       u.nickname,
       (select count(*) from friendships f where f.user_id = u.id)      as друзей,
       (select count(*) from collection_items c where c.user_id = u.id) as версий
from users u
order by u.id;
