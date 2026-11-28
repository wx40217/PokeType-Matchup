export type PokemonTypeKey =
  | "normal"
  | "fighting"
  | "flying"
  | "poison"
  | "ground"
  | "rock"
  | "bug"
  | "ghost"
  | "steel"
  | "fire"
  | "water"
  | "grass"
  | "electric"
  | "psychic"
  | "ice"
  | "dragon"
  | "dark"
  | "fairy";

export interface PokemonTypeInfo {
  key: PokemonTypeKey;
  label: string;
  en: string;
  shortLabel: string;
  color: string;
  textColor: string;
  icon: string;
}

function getRelativeLuminance(hex: string): number {
  const intValue = parseInt(hex.slice(1), 16);
  const channels = [(intValue >> 16) & 255, (intValue >> 8) & 255, intValue & 255].map(
    (channel) => {
      const normalized = channel / 255;
      return normalized <= 0.03928
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
    },
  );
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function getAccessibleTextColor(hex: string): string {
  const darkInk = "#161B18";
  const lightInk = "#FFFFFF";
  const bgL = getRelativeLuminance(hex);
  const darkL = getRelativeLuminance(darkInk);
  const lightL = getRelativeLuminance(lightInk);

  const darkContrast = (Math.max(bgL, darkL) + 0.05) / (Math.min(bgL, darkL) + 0.05);
  const lightContrast = (Math.max(bgL, lightL) + 0.05) / (Math.min(bgL, lightL) + 0.05);

  return darkContrast >= lightContrast ? darkInk : lightInk;
}

const RAW_TYPES: Array<[PokemonTypeKey, string, string, string, string]> = [
  ["normal", "一般", "Normal", "普", "#9B9A90"],
  ["fighting", "格斗", "Fighting", "斗", "#C85A1E"],
  ["flying", "飞行", "Flying", "飞", "#5E84F2"],
  ["poison", "毒", "Poison", "毒", "#9840CC"],
  ["ground", "地面", "Ground", "地", "#C49A3E"],
  ["rock", "岩石", "Rock", "岩", "#AC9338"],
  ["bug", "虫", "Bug", "虫", "#869C16"],
  ["ghost", "幽灵", "Ghost", "幽", "#5F4FA3"],
  ["steel", "钢", "Steel", "钢", "#7E8399"],
  ["fire", "火", "Fire", "火", "#E57122"],
  ["water", "水", "Water", "水", "#4A7FE8"],
  ["grass", "草", "Grass", "草", "#5FAF38"],
  ["electric", "电", "Electric", "电", "#EBC118"],
  ["psychic", "超能力", "Psychic", "超", "#EA4678"],
  ["ice", "冰", "Ice", "冰", "#6AC6C6"],
  ["dragon", "龙", "Dragon", "龙", "#6332ED"],
  ["dark", "恶", "Dark", "恶", "#685142"],
  ["fairy", "妖精", "Fairy", "妖", "#D272A3"],
];

export const POKEMON_TYPES: PokemonTypeInfo[] = RAW_TYPES.map(
  ([key, label, en, shortLabel, color]) => ({
    key,
    label,
    en,
    shortLabel,
    color,
    textColor: getAccessibleTextColor(color),
    icon: `/assets/types/${key}.png`,
  }),
);

export const TYPE_MAP: Record<PokemonTypeKey, PokemonTypeInfo> = Object.fromEntries(
  POKEMON_TYPES.map((item) => [item.key, item]),
) as Record<PokemonTypeKey, PokemonTypeInfo>;

export const TYPE_KEYS: PokemonTypeKey[] = POKEMON_TYPES.map((t) => t.key);

/**
 * Official Gen 6–9 18-type effectiveness chart (Attacker -> Defender -> Multiplier).
 * Entries omitted default to 1x.
 */
export const TYPE_CHART: Record<PokemonTypeKey, Partial<Record<PokemonTypeKey, number>>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fighting: {
    normal: 2,
    flying: 0.5,
    poison: 0.5,
    rock: 2,
    bug: 0.5,
    ghost: 0,
    steel: 2,
    psychic: 0.5,
    ice: 2,
    dark: 2,
    fairy: 0.5,
  },
  flying: { fighting: 2, rock: 0.5, bug: 2, steel: 0.5, grass: 2, electric: 0.5 },
  poison: { poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, grass: 2, fairy: 2 },
  ground: { flying: 0, poison: 2, rock: 2, bug: 0.5, steel: 2, fire: 2, grass: 0.5, electric: 2 },
  rock: { fighting: 0.5, flying: 2, ground: 0.5, bug: 2, steel: 0.5, fire: 2, ice: 2 },
  bug: {
    fighting: 0.5,
    flying: 0.5,
    poison: 0.5,
    ghost: 0.5,
    steel: 0.5,
    fire: 0.5,
    grass: 2,
    psychic: 2,
    dark: 2,
    fairy: 0.5,
  },
  ghost: { normal: 0, ghost: 2, psychic: 2, dark: 0.5 },
  steel: { rock: 2, steel: 0.5, fire: 0.5, water: 0.5, electric: 0.5, ice: 2, fairy: 2 },
  fire: { rock: 0.5, bug: 2, steel: 2, fire: 0.5, water: 0.5, grass: 2, ice: 2, dragon: 0.5 },
  water: { ground: 2, rock: 2, fire: 2, water: 0.5, grass: 0.5, dragon: 0.5 },
  grass: {
    flying: 0.5,
    poison: 0.5,
    ground: 2,
    rock: 2,
    bug: 0.5,
    steel: 0.5,
    fire: 0.5,
    water: 2,
    grass: 0.5,
    dragon: 0.5,
  },
  electric: { flying: 2, ground: 0, water: 2, grass: 0.5, electric: 0.5, dragon: 0.5 },
  psychic: { fighting: 2, poison: 2, steel: 0.5, psychic: 0.5, dark: 0 },
  ice: { flying: 2, ground: 2, steel: 0.5, fire: 0.5, water: 0.5, grass: 2, ice: 0.5, dragon: 2 },
  dragon: { steel: 0.5, dragon: 2, fairy: 0 },
  dark: { fighting: 0.5, ghost: 2, psychic: 2, dark: 0.5, fairy: 0.5 },
  fairy: { fighting: 2, poison: 0.5, steel: 0.5, fire: 0.5, dragon: 2, dark: 2 },
};

export type DefensiveAbilityId =
  | "none"
  | "levitate"
  | "thick-fat"
  | "water-absorb"
  | "flash-fire"
  | "volt-absorb"
  | "sap-sipper"
  | "earth-eater"
  | "dry-skin"
  | "heatproof"
  | "purifying-salt"
  | "fluffy"
  | "filter"
  | "wonder-guard";

export interface DefensiveAbilityOption {
  id: DefensiveAbilityId;
  label: string;
  effectText: string;
}

export const DEFENSIVE_ABILITIES: DefensiveAbilityOption[] = [
  { id: "none", label: "无特性", effectText: "标准属性相克" },
  { id: "levitate", label: "飘浮", effectText: "地面属性 0×" },
  { id: "thick-fat", label: "厚脂肪", effectText: "火、冰伤害 ×0.5" },
  { id: "water-absorb", label: "储水 / 引水", effectText: "水属性 0×" },
  { id: "flash-fire", label: "引火 / 焦炭窑", effectText: "火属性 0×" },
  { id: "volt-absorb", label: "蓄电 / 避雷针", effectText: "电属性 0×" },
  { id: "sap-sipper", label: "食草", effectText: "草属性 0×" },
  { id: "earth-eater", label: "食土", effectText: "地面属性 0×" },
  { id: "dry-skin", label: "干燥皮肤", effectText: "水 0×，火 ×1.25" },
  { id: "heatproof", label: "耐热", effectText: "火伤害 ×0.5" },
  { id: "purifying-salt", label: "洁净之盐", effectText: "幽灵伤害 ×0.5" },
  { id: "fluffy", label: "毛茸茸", effectText: "火伤害 ×2" },
  { id: "filter", label: "过滤 / 坚硬岩石", effectText: "效果绝佳 ×0.75" },
  { id: "wonder-guard", label: "奇异守护", effectText: "仅弱点有效" },
];

export type OffensiveModifierId =
  | "freeze-dry"
  | "scrappy"
  | "thousand-arrows"
  | "tinted-lens";

export interface OffensiveModifierOption {
  id: OffensiveModifierId;
  label: string;
  desc: string;
  relevantTypes?: PokemonTypeKey[];
}

export const OFFENSIVE_MODIFIERS: OffensiveModifierOption[] = [
  {
    id: "freeze-dry",
    label: "冷冻干燥",
    desc: "冰属性克制水属性 (2×)",
    relevantTypes: ["ice"],
  },
  {
    id: "scrappy",
    label: "胆量 / 心眼",
    desc: "一般、格斗可正常命中幽灵 (1×)",
    relevantTypes: ["normal", "fighting"],
  },
  {
    id: "thousand-arrows",
    label: "千箭齐发",
    desc: "地面可正常命中飞行 (1×)",
    relevantTypes: ["ground"],
  },
  {
    id: "tinted-lens",
    label: "有色眼镜",
    desc: "效果不佳伤害翻倍 (×2)",
  },
];
