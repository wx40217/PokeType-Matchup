import type { DefensiveAbilityId, PokemonTypeKey } from "./typeChart";

export interface PokemonPreset {
  id: string;
  name: string;
  en: string;
  types: [PokemonTypeKey] | [PokemonTypeKey, PokemonTypeKey];
  ability?: DefensiveAbilityId;
  featured?: boolean;
}

export const POKEMON_PRESETS: PokemonPreset[] = [
  // Curated Featured 6
  { id: "garchomp", name: "烈咬陆鲨", en: "Garchomp", types: ["dragon", "ground"], featured: true },
  { id: "scizor", name: "巨钳螳螂", en: "Scizor", types: ["bug", "steel"], featured: true },
  { id: "gholdengo", name: "赛富豪", en: "Gholdengo", types: ["steel", "ghost"], featured: true },
  { id: "flutter-mane", name: "振翼发", en: "Flutter Mane", types: ["ghost", "fairy"], featured: true },
  { id: "corviknight", name: "钢铠鸦", en: "Corviknight", types: ["flying", "steel"], featured: true },
  { id: "swampert", name: "巨沼怪", en: "Swampert", types: ["water", "ground"], featured: true },

  // Signature Ability & Classic Competitive Dual/Single Types (covering all 18 types richly)
  { id: "rotom-wash", name: "清洗洛托姆", en: "Rotom-Wash", types: ["electric", "water"], ability: "levitate" },
  { id: "heatran", name: "席多蓝恩", en: "Heatran", types: ["fire", "steel"], ability: "flash-fire" },
  { id: "garganacl", name: "盐石巨灵", en: "Garganacl", types: ["rock"], ability: "purifying-salt" },
  { id: "clodsire", name: "土王", en: "Clodsire", types: ["poison", "ground"], ability: "water-absorb" },
  { id: "snorlax", name: "卡比兽", en: "Snorlax", types: ["normal"], ability: "thick-fat" },
  { id: "shedinja", name: "脱壳忍者", en: "Shedinja", types: ["bug", "ghost"], ability: "wonder-guard" },
  { id: "orthworm", name: "拖拖蚓", en: "Orthworm", types: ["steel"], ability: "earth-eater" },
  { id: "dachsbun", name: "麻花犬", en: "Dachsbun", types: ["fairy"], ability: "flash-fire" },
  { id: "dragonite", name: "快龙", en: "Dragonite", types: ["dragon", "flying"] },
  { id: "dragapult", name: "多龙巴鲁托", en: "Dragapult", types: ["dragon", "ghost"] },
  { id: "tyranitar", name: "班基拉斯", en: "Tyranitar", types: ["rock", "dark"] },
  { id: "zacian", name: "苍响", en: "Zacian-Crowned", types: ["fairy", "steel"] },
  { id: "chien-pao", name: "古剑豹", en: "Chien-Pao", types: ["dark", "ice"] },
  { id: "miraidon", name: "密勒顿", en: "Miraidon", types: ["electric", "dragon"] },
  { id: "koraidon", name: "故勒顿", en: "Koraidon", types: ["fighting", "dragon"] },
  { id: "landorus", name: "土地云", en: "Landorus", types: ["ground", "flying"] },
  { id: "charizard", name: "喷火龙", en: "Charizard", types: ["fire", "flying"] },
  { id: "gengar", name: "耿鬼", en: "Gengar", types: ["ghost", "poison"] },
  { id: "lucario", name: "路卡利欧", en: "Lucario", types: ["fighting", "steel"] },
  { id: "gardevoir", name: "沙奈朵", en: "Gardevoir", types: ["psychic", "fairy"] },
  { id: "kingambit", name: "仆刀将军", en: "Kingambit", types: ["dark", "steel"] },
  { id: "iron-valiant", name: "铁武者", en: "Iron Valiant", types: ["fairy", "fighting"] },
  { id: "archaludon", name: "铝钢桥龙", en: "Archaludon", types: ["steel", "dragon"] },
  { id: "urshifu-rapid", name: "连击流熊师", en: "Urshifu-Rapid", types: ["fighting", "water"] },
  { id: "ferrothorn", name: "坚果哑铃", en: "Ferrothorn", types: ["grass", "steel"] },
  { id: "toxapex", name: "超坏星", en: "Toxapex", types: ["poison", "water"] },
  { id: "incineroar", name: "咆哮虎", en: "Incineroar", types: ["fire", "dark"] },
  { id: "rillaboom", name: "金刚猩", en: "Rillaboom", types: ["grass"] },
  { id: "volcarona", name: "火神蛾", en: "Volcarona", types: ["bug", "fire"] },
  { id: "baxcalibur", name: "戟脊龙", en: "Baxcalibur", types: ["dragon", "ice"] },
  { id: "metagross", name: "巨金怪", en: "Metagross", types: ["steel", "psychic"] },
  { id: "ursaluna-bm", name: "赫月月月熊", en: "Ursaluna-Bloodmoon", types: ["ground", "normal"] },
  { id: "farigiraf", name: "奇麒麟", en: "Farigiraf", types: ["normal", "psychic"] },
  { id: "staraptor", name: "姆克鹰", en: "Staraptor", types: ["normal", "flying"] },
  { id: "zapdos", name: "闪电鸟", en: "Zapdos", types: ["electric", "flying"] },
  { id: "magnezone", name: "自爆磁怪", en: "Magnezone", types: ["electric", "steel"] },
  { id: "ninetales-a", name: "阿罗拉九尾", en: "Ninetales-Alola", types: ["ice", "fairy"] },
  { id: "iron-bundle", name: "铁包袱", en: "Iron Bundle", types: ["ice", "water"] },
  { id: "glimmora", name: "晶光花", en: "Glimmora", types: ["rock", "poison"] },
  { id: "amoonguss", name: "败露球菇", en: "Amoonguss", types: ["grass", "poison"] },
  { id: "ogerpon-wellspring", name: "水井厄诡椪", en: "Ogerpon-Wellspring", types: ["grass", "water"], ability: "water-absorb" },
  { id: "ogerpon-hearthflame", name: "火灶厄诡椪", en: "Ogerpon-Hearthflame", types: ["grass", "fire"] },
  { id: "calyrex-shadow", name: "黑马蕾冠王", en: "Calyrex-Shadow", types: ["psychic", "ghost"] },
  { id: "gyarados", name: "暴鲤龙", en: "Gyarados", types: ["water", "flying"] },
  { id: "heracross", name: "赫拉克罗斯", en: "Heracross", types: ["bug", "fighting"] },
  { id: "terrakion", name: "代拉基翁", en: "Terrakion", types: ["rock", "fighting"] },
  { id: "meowscarada", name: "魔幻假面喵", en: "Meowscarada", types: ["grass", "dark"] },
];

export interface AttackPreset {
  id: string;
  label: string;
  note: string;
  types: PokemonTypeKey[];
  featured?: boolean;
}

export const ATTACK_PRESETS: AttackPreset[] = [
  { id: "boltbeam", label: "电 + 冰", note: "经典广打击面", types: ["electric", "ice"], featured: true },
  { id: "edgequake", label: "岩 + 地", note: "物攻高威力互补", types: ["rock", "ground"], featured: true },
  { id: "ghostfight", label: "幽 + 斗", note: "近乎零盲点", types: ["ghost", "fighting"], featured: true },
  { id: "iceground", label: "冰 + 地", note: "克制热门龙钢", types: ["ice", "ground"], featured: true },
  { id: "dragonfireground", label: "龙 + 火 + 地", note: "龙系三攻体系", types: ["dragon", "fire", "ground"], featured: true },
  { id: "fairyfireground", label: "妖 + 火 + 地", note: "妖精破钢补盲", types: ["fairy", "fire", "ground"], featured: true },
  { id: "waterice", label: "水 + 冰", note: "水系常规双攻", types: ["water", "ice"] },
  { id: "waterground", label: "水 + 地", note: "攻防一体双本", types: ["water", "ground"] },
  { id: "firegrass", label: "火 + 草", note: "破水地岩核心", types: ["fire", "grass"] },
  { id: "fireground", label: "火 + 地", note: "压制钢毒火", types: ["fire", "ground"] },
  { id: "darkfight", label: "恶 + 斗", note: "破超幽钢组合", types: ["dark", "fighting"] },
  { id: "psychicfight", label: "超 + 斗", note: "超能反制恶钢", types: ["psychic", "fighting"] },
  { id: "flyingfight", label: "飞 + 斗", note: "高速压制体系", types: ["flying", "fighting"] },
  { id: "poisonground", label: "毒 + 地", note: "针对妖精与钢", types: ["poison", "ground"] },
  { id: "steelfight", label: "钢 + 斗", note: "破岩冰妖钢", types: ["steel", "fighting"] },
  { id: "bugground", label: "虫 + 地", note: "补盲火毒钢岩", types: ["bug", "ground"] },
  { id: "normalground", label: "一般 + 地", note: "破岩钢补盲", types: ["normal", "ground"] },
  { id: "normalghost", label: "一般 + 幽", note: "双本互补盲点", types: ["normal", "ghost"] },
  { id: "waterelectricice", label: "水 + 电 + 冰", note: "特攻三连覆盖", types: ["water", "electric", "ice"] },
  { id: "grassfirewater", label: "草 + 火 + 水", note: "御三家联防轴", types: ["grass", "fire", "water"] },
];

export function sameTypeSet(a: PokemonTypeKey[], b: PokemonTypeKey[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((t) => b.includes(t));
}

export function findExactDefensePresets(types: PokemonTypeKey[]): PokemonPreset[] {
  if (types.length === 0) return [];
  return POKEMON_PRESETS.filter((p) => sameTypeSet(p.types, types));
}
