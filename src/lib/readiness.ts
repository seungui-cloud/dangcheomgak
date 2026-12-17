import { PROFILE_LABELS, type CatalogEvent, type Profile } from "./types";

export type Readiness = {
  level: "ready" | "check" | "missing" | "blocked";
  missing: (keyof Profile)[];
  /** 저장한 정보와 맞지 않는 조건 */
  blocked: string[];
  /** 저장한 정보만으로는 알 수 없어 직접 확인할 조건 */
  unknown: string[];
};

function ageOf(birth: string): number | null {
  const [year, month, day] = birth.split("-").map(Number);
  if (!year || !month || !day) return null;
  const now = new Date();
  const hadBirthday =
    now.getMonth() + 1 > month || (now.getMonth() + 1 === month && now.getDate() >= day);
  return now.getFullYear() - year - (hadBirthday ? 0 : 1);
}

/** 저장한 정보로 이 이벤트에 응모할 수 있는지 판단한다. */
export function checkReadiness(
  { fields, target }: Pick<CatalogEvent, "fields" | "target">,
  profile: Profile | null,
): Readiness {
  const missing = fields.filter((field) => !profile?.[field]);
  const blocked: string[] = [];
  const unknown: string[] = [];

  if (target?.minAge) {
    const condition = `만 ${target.minAge}세 이상`;
    const age = ageOf(profile?.birth ?? "");
    if (age === null) unknown.push(condition);
    else if (age < target.minAge) blocked.push(condition);
  }
  if (target?.regions) {
    const condition = `${target.regions.join(", ")} 거주`;
    const address = profile?.address;
    if (!address) unknown.push(condition);
    else if (!target.regions.some((region) => address.startsWith(region))) blocked.push(condition);
  }

  const level =
    blocked.length > 0 ? "blocked" : missing.length > 0 ? "missing" : unknown.length > 0 ? "check" : "ready";
  return { level, missing, blocked, unknown };
}

export function describeReadiness({ level, missing, blocked, unknown }: Readiness): string {
  switch (level) {
    case "ready":
      return "내 정보로 응모할 수 있어요";
    case "check":
      return `정보는 준비됐어요. 대상인지 확인해 주세요: ${unknown.join(", ")}`;
    case "missing":
      return `정보가 더 필요해요: ${missing.map((field) => PROFILE_LABELS[field]).join(", ")}`;
    case "blocked":
      return `저장한 정보로는 대상이 아니에요: ${blocked.join(", ")}`;
  }
}
