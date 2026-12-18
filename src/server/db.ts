import { Pool, type QueryResultRow } from "pg";

const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
let pool: Pool | undefined;

export async function query<Row extends QueryResultRow>(text: string, values: unknown[] = []): Promise<Row[]> {
  pool ??= new Pool({ connectionString, max: 5, idleTimeoutMillis: 5_000 });
  return (await pool.query<Row>(text, values)).rows;
}

export const hasDatabase = () => Boolean(connectionString);

/** 로그인에 필요한 설정 중 빠진 것의 이름. 값은 절대 돌려주지 않는다. */
export function missingSettings(): string[] {
  const settings = {
    DATABASE_URL: connectionString,
    KAKAO_CLIENT_ID: process.env.KAKAO_CLIENT_ID,
    KAKAO_CLIENT_SECRET: process.env.KAKAO_CLIENT_SECRET,
    // 개인정보처리방침에 문의처가 없으면 로그인을 열지 않는다.
    CONTACT_EMAIL: process.env.CONTACT_EMAIL,
  };
  return Object.entries(settings).filter(([, value]) => !value).map(([name]) => name);
}
