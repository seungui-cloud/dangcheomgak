// 배포할 때 Vercel이 실행한다(vercel-build). 여러 번 실행해도 안전하다.
import pg from "pg";

const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
if (!connectionString) {
  console.log("DATABASE_URL이 없어 테이블 준비를 건너뜁니다.");
  process.exit(0);
}

const client = new pg.Client({ connectionString });
await client.connect();
try {
  await client.query(`
    create table if not exists users (
      id uuid primary key default gen_random_uuid(),
      kakao_id text not null unique,
      created_at timestamptz not null default now()
    );
    create table if not exists sessions (
      token_hash text primary key,
      user_id uuid not null references users(id) on delete cascade,
      expires_at timestamptz not null
    );
    create index if not exists sessions_user_id on sessions(user_id);
    create table if not exists records (
      user_id uuid not null references users(id) on delete cascade,
      event_id text not null,
      status text not null,
      changed_at bigint not null,
      primary key (user_id, event_id)
    );
    -- 배포 없이 올린 이벤트. src/data/events.ts보다 우선한다. 지우지 않는다(응모 기록이 id를 참조한다).
    create table if not exists events (
      id text primary key,
      data jsonb not null,
      updated_at timestamptz not null default now()
    );
    -- 관리 화면(/admin)에서 고친 이벤트. events:publish 스크립트가 덮어쓰지 않는다.
    alter table events add column if not exists edited_in_admin boolean not null default false;
  `);
  console.log("테이블을 준비했습니다.");
} finally {
  await client.end();
}
