import {
  DEFENSIVE_ABILITIES,
  POKEMON_TYPES,
  TYPE_CHART,
  TYPE_KEYS,
  type DefensiveAbilityId,
  type OffensiveModifierId,
  type PokemonTypeKey,
} from "../data/typeChart";

export type AppViewMode = "defense" | "attack" | "matrix";

export function getSingleMatchup(
  attacker: PokemonTypeKey,
  defender: PokemonTypeKey,
  offensiveMods: OffensiveModifierId[] = [],
): number {
  if (attacker === "ice" && defender === "water" && offensiveMods.includes("freeze-dry")) {
    return 2;
  }
  if (
    (attacker === "normal" || attacker === "fighting") &&
    defender === "ghost" &&
    offensiveMods.includes("scrappy")
  ) {
    return 1;
  }
  if (
    attacker === "ground" &&
    defender === "flying" &&
    offensiveMods.includes("thousand-arrows")
  ) {
    return 1;
  }
  return TYPE_CHART[attacker][defender] ?? 1;
}

export function getCombinedMatchup(
  attacker: PokemonTypeKey,
  defenders: PokemonTypeKey[],
  offensiveMods: OffensiveModifierId[] = [],
): number {
  let mult = defenders.reduce(
    (acc, defender) => acc * getSingleMatchup(attacker, defender, offensiveMods),
    1,
  );
  if (offensiveMods.includes("tinted-lens") && mult > 0 && mult < 1) {
    mult *= 2;
  }
  return mult;
}

export function getDefenseMultiplier(
  attacker: PokemonTypeKey,
  defenders: PokemonTypeKey[],
  ability: DefensiveAbilityId = "none",
): number {
  let mult = defenders.reduce((acc, defender) => acc * (TYPE_CHART[attacker][defender] ?? 1), 1);

  switch (ability) {
    case "levitate":
    case "earth-eater":
      if (attacker === "ground") return 0;
      break;
    case "water-absorb":
      if (attacker === "water") return 0;
      break;
    case "flash-fire":
      if (attacker === "fire") return 0;
      break;
    case "volt-absorb":
      if (attacker === "electric") return 0;
      break;
    case "sap-sipper":
      if (attacker === "grass") return 0;
      break;
    case "thick-fat":
      if (attacker === "fire" || attacker === "ice") mult *= 0.5;
      break;
    case "heatproof":
      if (attacker === "fire") mult *= 0.5;
      break;
    case "purifying-salt":
      if (attacker === "ghost") mult *= 0.5;
      break;
    case "dry-skin":
      if (attacker === "water") return 0;
      if (attacker === "fire") mult *= 1.25;
      break;
    case "fluffy":
      if (attacker === "fire") mult *= 2;
      break;
    case "filter":
      if (mult > 1) mult *= 0.75;
      break;
    case "wonder-guard":
      if (mult <= 1) return 0;
      break;
    default:
      break;
  }

  return Math.round(mult * 1000) / 1000;
}

export interface DefenseBucket {
  multiplier: number;
  types: PokemonTypeKey[];
}

export interface DefenseAnalysis {
  buckets: DefenseBucket[];
  weakCount: number;
  quadWeakCount: number;
  neutralCount: number;
  resistCount: number;
  immuneCount: number;
  byMultiplier: Map<number, PokemonTypeKey[]>;
}

export function buildDefenseAnalysis(
  defenders: PokemonTypeKey[],
  ability: DefensiveAbilityId = "none",
): DefenseAnalysis {
  const byMultiplier = new Map<number, PokemonTypeKey[]>();
  let weakCount = 0;
  let quadWeakCount = 0;
  let neutralCount = 0;
  let resistCount = 0;
  let immuneCount = 0;

  for (const attacker of TYPE_KEYS) {
    const mult = getDefenseMultiplier(attacker, defenders, ability);
    const list = byMultiplier.get(mult) ?? [];
    list.push(attacker);
    byMultiplier.set(mult, list);

    if (mult === 0) {
      immuneCount += 1;
    } else if (mult > 1) {
      weakCount += 1;
      if (mult >= 4) quadWeakCount += 1;
    } else if (mult < 1) {
      resistCount += 1;
    } else {
      neutralCount += 1;
    }
  }

  const sortedKeys = [...byMultiplier.keys()].sort((a, b) => b - a);
  const buckets: DefenseBucket[] = sortedKeys.map((multiplier) => ({
    multiplier,
    types: byMultiplier.get(multiplier) ?? [],
  }));

  return {
    buckets,
    weakCount,
    quadWeakCount,
    neutralCount,
    resistCount,
    immuneCount,
    byMultiplier,
  };
}

export interface TargetMatch {
  defenders: [PokemonTypeKey] | [PokemonTypeKey, PokemonTypeKey];
  multiplier: number;
  bestMove: PokemonTypeKey;
}

export interface AttackBucket {
  multiplier: number;
  single: TargetMatch[];
  dual: TargetMatch[];
}

export interface CoverageSuggestion {
  type: PokemonTypeKey;
  resolvedSingle: number;
  resolvedDual: number;
  remainingBlindDual: number;
  newSuperDual: number;
}

export interface AttackAnalysis {
  buckets: AttackBucket[];
  superSingle: number;
  neutralSingle: number;
  blindSingle: number;
  superDual: number;
  neutralDual: number;
  blindDual: number;
  blindSingleTargets: TargetMatch[];
  blindDualTargets: TargetMatch[];
  suggestions: CoverageSuggestion[];
}

// Precompute all 153 unordered dual-type pairs once
export const ALL_DUAL_PAIRS: Array<[PokemonTypeKey, PokemonTypeKey]> = (() => {
  const pairs: Array<[PokemonTypeKey, PokemonTypeKey]> = [];
  for (let i = 0; i < TYPE_KEYS.length; i += 1) {
    for (let j = i + 1; j < TYPE_KEYS.length; j += 1) {
      pairs.push([TYPE_KEYS[i], TYPE_KEYS[j]]);
    }
  }
  return pairs;
})();

function bestMatchAcrossMoves(
  moves: PokemonTypeKey[],
  defenders: [PokemonTypeKey] | [PokemonTypeKey, PokemonTypeKey],
  offensiveMods: OffensiveModifierId[],
): TargetMatch {
  let bestMult = -1;
  let bestMove = moves[0];

  for (const move of moves) {
    const mult = getCombinedMatchup(move, defenders, offensiveMods);
    if (mult > bestMult) {
      bestMult = mult;
      bestMove = move;
    }
  }

  return {
    defenders,
    multiplier: bestMult,
    bestMove,
  };
}

export function buildAttackAnalysis(
  attackers: PokemonTypeKey[],
  offensiveMods: OffensiveModifierId[] = [],
): AttackAnalysis {
  const singleMap = new Map<number, TargetMatch[]>();
  const dualMap = new Map<number, TargetMatch[]>();

  let superSingle = 0;
  let neutralSingle = 0;
  let blindSingle = 0;
  let superDual = 0;
  let neutralDual = 0;
  let blindDual = 0;

  const blindSingleTargets: TargetMatch[] = [];
  const blindDualTargets: TargetMatch[] = [];

  for (const key of TYPE_KEYS) {
    const match = bestMatchAcrossMoves(attackers, [key], offensiveMods);
    const list = singleMap.get(match.multiplier) ?? [];
    list.push(match);
    singleMap.set(match.multiplier, list);

    if (match.multiplier > 1) superSingle += 1;
    else if (match.multiplier === 1) neutralSingle += 1;
    else {
      blindSingle += 1;
      blindSingleTargets.push(match);
    }
  }

  for (const pair of ALL_DUAL_PAIRS) {
    const match = bestMatchAcrossMoves(attackers, pair, offensiveMods);
    const list = dualMap.get(match.multiplier) ?? [];
    list.push(match);
    dualMap.set(match.multiplier, list);

    if (match.multiplier > 1) superDual += 1;
    else if (match.multiplier === 1) neutralDual += 1;
    else {
      blindDual += 1;
      blindDualTargets.push(match);
    }
  }

  const allMultipliers = new Set<number>([...singleMap.keys(), ...dualMap.keys()]);
  const sortedMultipliers = [...allMultipliers].sort((a, b) => b - a);
  const buckets: AttackBucket[] = sortedMultipliers.map((multiplier) => ({
    multiplier,
    single: singleMap.get(multiplier) ?? [],
    dual: dualMap.get(multiplier) ?? [],
  }));

  // Calculate top 3 suggested coverage types if fewer than 4 moves selected
  const suggestions: CoverageSuggestion[] = [];
  if (attackers.length > 0 && attackers.length < 4 && (blindSingle > 0 || blindDual > 0)) {
    const candidateStats: CoverageSuggestion[] = [];
    for (const candidate of TYPE_KEYS) {
      if (attackers.includes(candidate)) continue;

      let resolvedSingle = 0;
      for (const target of blindSingleTargets) {
        if (getCombinedMatchup(candidate, target.defenders, offensiveMods) >= 1) {
          resolvedSingle += 1;
        }
      }

      let resolvedDual = 0;
      let newSuperDual = 0;
      for (const target of blindDualTargets) {
        const m = getCombinedMatchup(candidate, target.defenders, offensiveMods);
        if (m >= 1) resolvedDual += 1;
        if (m > 1) newSuperDual += 1;
      }

      if (resolvedDual > 0 || resolvedSingle > 0) {
        candidateStats.push({
          type: candidate,
          resolvedSingle,
          resolvedDual,
          remainingBlindDual: blindDual - resolvedDual,
          newSuperDual,
        });
      }
    }

    candidateStats.sort((a, b) => {
      if (b.resolvedDual !== a.resolvedDual) return b.resolvedDual - a.resolvedDual;
      if (b.resolvedSingle !== a.resolvedSingle) return b.resolvedSingle - a.resolvedSingle;
      return b.newSuperDual - a.newSuperDual;
    });

    suggestions.push(...candidateStats.slice(0, 3));
  }

  return {
    buckets,
    superSingle,
    neutralSingle,
    blindSingle,
    superDual,
    neutralDual,
    blindDual,
    blindSingleTargets,
    blindDualTargets,
    suggestions,
  };
}

export function formatMultiplierText(value: number): string {
  if (value === 0) return "0×";
  if (value === 0.25) return "¼×";
  if (value === 0.5) return "½×";
  if (value === 0.125) return "⅛×";
  if (value === 0.75) return "¾×";
  if (value === 1.5) return "1.5×";
  if (value === 1.25) return "1.25×";
  if (value === 2.5) return "2.5×";
  if (value === 3) return "3×";
  return `${value}×`;
}

export function getMultiplierSemantic(
  value: number,
  mode: "defense" | "attack",
): { label: string; tone: "danger" | "warn" | "neutral" | "good" | "great" | "immune" } {
  if (mode === "defense") {
    if (value >= 4) return { label: "极度危险", tone: "danger" };
    if (value > 1) return { label: "弱点承伤", tone: "warn" };
    if (value === 1) return { label: "正常伤害", tone: "neutral" };
    if (value === 0) return { label: "完全免疫", tone: "immune" };
    if (value <= 0.25) return { label: "强力抗性", tone: "great" };
    return { label: "常规抗性", tone: "good" };
  }

  if (value >= 4) return { label: "四倍克制", tone: "great" };
  if (value > 1) return { label: "效果绝佳", tone: "good" };
  if (value === 1) return { label: "常规伤害", tone: "neutral" };
  if (value === 0) return { label: "完全无效", tone: "danger" };
  if (value <= 0.25) return { label: "极低伤害", tone: "warn" };
  return { label: "效果不佳", tone: "warn" };
}

const VALID_TYPE_SET = new Set<string>(TYPE_KEYS);
const VALID_ABILITY_SET = new Set<string>(DEFENSIVE_ABILITIES.map((a) => a.id));

export interface UrlAppState {
  mode: AppViewMode;
  defenseTypes: PokemonTypeKey[];
  attackTypes: PokemonTypeKey[];
  ability: DefensiveAbilityId;
}

function parseParamsString(raw: string): Partial<UrlAppState> {
  const params = new URLSearchParams(raw);
  const rawMode = params.get("mode");
  const mode: AppViewMode | undefined =
    rawMode === "defense" || rawMode === "attack" || rawMode === "matrix"
      ? rawMode
      : undefined;

  const rawTypes = (params.get("types") ?? "")
    .split(/[,\-_+]/)
    .map((s) => s.trim().toLowerCase())
    .filter((s): s is PokemonTypeKey => VALID_TYPE_SET.has(s));

  const uniqueTypes = [...new Set(rawTypes)];

  const rawAbility = params.get("ability") ?? "none";
  const ability: DefensiveAbilityId = VALID_ABILITY_SET.has(rawAbility)
    ? (rawAbility as DefensiveAbilityId)
    : "none";

  const result: Partial<UrlAppState> = {};
  if (mode) result.mode = mode;
  if (mode === "attack") {
    if (uniqueTypes.length > 0) result.attackTypes = uniqueTypes.slice(0, 4);
  } else if (uniqueTypes.length > 0) {
    result.defenseTypes = uniqueTypes.slice(0, 2);
  }
  if (ability !== "none") result.ability = ability;
  return result;
}

export function parseUrlState(hash: string, search = ""): Partial<UrlAppState> {
  const cleanedHash = hash.replace(/^#\/?/, "").trim();

  if (cleanedHash) {
    // Support query-like hash (#mode=defense&types=bug-fire)
    if (cleanedHash.includes("=")) {
      return parseParamsString(cleanedHash);
    }

    // Clean path-like hash: #defense/bug-fire or #defense/dragon-ground/levitate or #matrix
    const [rawMode, rawTypesPart = "", rawAbility = "none"] = cleanedHash.split("/");
    const mode: AppViewMode | undefined =
      rawMode === "defense" || rawMode === "attack" || rawMode === "matrix"
        ? rawMode
        : undefined;

    const uniqueTypes = [
      ...new Set(
        rawTypesPart
          .split(/[,\-_+]/)
          .map((s) => s.trim().toLowerCase())
          .filter((s): s is PokemonTypeKey => VALID_TYPE_SET.has(s)),
      ),
    ];

    const ability: DefensiveAbilityId = VALID_ABILITY_SET.has(rawAbility)
      ? (rawAbility as DefensiveAbilityId)
      : "none";

    const result: Partial<UrlAppState> = {};
    if (mode) result.mode = mode;
    if (mode === "attack") {
      if (uniqueTypes.length > 0) result.attackTypes = uniqueTypes.slice(0, 4);
    } else if (uniqueTypes.length > 0) {
      result.defenseTypes = uniqueTypes.slice(0, 2);
    }
    if (ability !== "none") result.ability = ability;
    return result;
  }

  // Backward compatibility for legacy ?mode=... query links
  if (search) {
    return parseParamsString(search);
  }

  return {};
}

export function buildShareUrl(state: UrlAppState): string {
  const url = new URL(window.location.href);
  url.search = "";

  const segments: string[] = [state.mode];
  if (state.mode === "defense" && state.defenseTypes.length > 0) {
    segments.push(state.defenseTypes.join("-"));
    if (state.ability !== "none") {
      segments.push(state.ability);
    }
  } else if (state.mode === "attack" && state.attackTypes.length > 0) {
    segments.push(state.attackTypes.join("-"));
  }

  url.hash = `#${segments.join("/")}`;
  return url.toString();
}

export function matchTypeQuery(query: string): PokemonTypeKey[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return POKEMON_TYPES.filter(
    (t) =>
      t.label.toLowerCase().includes(q) ||
      t.en.toLowerCase().includes(q) ||
      t.shortLabel.toLowerCase() === q,
  ).map((t) => t.key);
}
