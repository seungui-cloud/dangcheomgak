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
    -- 이용자 제보: 이벤트 문제, 새 이벤트, 자동 응모 실패 기록. 이름·연락처는 받지 않는다.
    -- sender는 하루 단위로 바뀌는 IP 해시로, 같은 사람이 너무 많이 보내는 것만 막는다.
    create table if not exists reports (
      id bigserial primary key,
      kind text not null,
      event_id text,
      reason text,
      body text,
      url text,
      log jsonb,
      app_version text,
      device text,
      sender text not null,
      status text not null default 'open',
      created_at timestamptz not null default now()
    );
    create index if not exists reports_status on reports(status, created_at desc);
    create index if not exists reports_sender on reports(sender, created_at desc);
    -- 이벤트 제보 보상: 앱이 만든 무작위 제보 번호(reporter)와, 관리자가 보상을 준 때·끝나는 때
    alter table reports add column if not exists reporter text;
    alter table reports add column if not exists rewarded_at timestamptz;
    alter table reports add column if not exists reward_until timestamptz;
    create index if not exists reports_reporter on reports(reporter, rewarded_at desc) where reporter is not null;
    -- 답변 모음(auto.questions[].pool)을 누가 몇 번째 글로 받았는지. 같은 글이 두 번 나가지 않게 선착순으로 한 칸씩 나눈다.
    -- claimant는 앱이 만든 무작위 번호와 응모하는 사람(나·함께 응모할 사람)의 구분값을 합친 것이다. 이름·연락처는 없다.
    create table if not exists answer_claims (
      event_id text not null,
      question_id text not null,
      claimant text not null,
      slot int not null,
      created_at timestamptz not null default now(),
      primary key (event_id, question_id, claimant),
      unique (event_id, question_id, slot)
    );
    -- 1.1.0 앱부터: 응모 화면을 열 때 1시간만 잡아 두고(hold_until), 제출하면 확정(null)한다. 예전 줄은 null이라 확정으로 남는다.
    alter table answer_claims add column if not exists hold_until timestamptz;
  `);
  console.log("테이블을 준비했습니다.");
} finally {
  await client.end();
}
