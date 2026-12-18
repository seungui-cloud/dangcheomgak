import { ME, useCompanions, usePersonId, useProfile } from "./store";
import type { Profile } from "./types";

export type Person = { id: string; label: string; profile: Profile | null };

/**
 * 응모하는 사람들: 나와 함께 응모할 사람. 아직 불러오지 못했으면 undefined.
 * current는 메인에서 고른 사람이고, 지운 사람을 골라 두었으면 나로 돌아간다.
 */
export function usePeople(): { people: Person[]; current: Person } | undefined {
  const profile = useProfile();
  const companions = useCompanions();
  const chosen = usePersonId();
  if (profile === undefined || companions === undefined || chosen === undefined) return undefined;
  const people: Person[] = [
    { id: ME, label: "나", profile },
    ...companions.map(({ id, relation, agreedAt: _agreed, ...rest }) => ({
      id,
      label: relation,
      profile: rest as Profile,
    })),
  ];
  return { people, current: people.find((person) => person.id === chosen) ?? people[0] };
}
