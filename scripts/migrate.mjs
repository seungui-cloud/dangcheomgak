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
  `);
  console.log("테이블을 준비했습니다.");
} finally {
  await client.end();
}
