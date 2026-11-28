import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import {
  DEFENSIVE_ABILITIES,
  TYPE_MAP,
  type DefensiveAbilityId,
  type PokemonTypeKey,
} from "../data/typeChart";
import {
  ATTACK_PRESETS,
  POKEMON_PRESETS,
  findExactDefensePresets,
  sameTypeSet,
  type AttackPreset,
  type PokemonPreset,
} from "../data/presets";
import { TypeIcon } from "./TypePlate";

interface PresetStripProps {
  mode: "defense" | "attack";
  selectedTypes: PokemonTypeKey[];
  ability: DefensiveAbilityId;
  hoveredGridType: PokemonTypeKey | null;
  onPreviewTypes: (types: PokemonTypeKey[] | null) => void;
  onApplyDefensePreset: (preset: PokemonPreset) => void;
  onApplyAttackPreset: (preset: AttackPreset) => void;
  onAbilityChange: (ability: DefensiveAbilityId) => void;
  onClearDefense: () => void;
  onCommit?: () => void;
}

const INITIAL_VISIBLE_COUNT = 8;

export function PresetStrip({
  mode,
  selectedTypes,
  ability,
  hoveredGridType,
  onPreviewTypes,
  onApplyDefensePreset,
  onApplyAttackPreset,
  onAbilityChange,
  onClearDefense,
  onCommit,
}: PresetStripProps) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const scopeKey = `${mode}:${selectedTypes.join(",")}`;
  const expanded = expandedKey === scopeKey;

  const toggleExpanded = () =>
    setExpandedKey((prev) => (prev === scopeKey ? null : scopeKey));

  const defenseState = useMemo(() => {
    if (selectedTypes.length === 0) {
      return {
        title: "常见宝可梦组合",
        exactMatches: [] as PokemonPreset[],
        items: POKEMON_PRESETS.filter((p) => p.featured),
      };
    }

    if (selectedTypes.length === 1) {
      const target = selectedTypes[0];
      const matching = POKEMON_PRESETS.filter((p) => p.types.includes(target)).sort(
        (a, b) => {
          if (b.types.length !== a.types.length) return b.types.length - a.types.length;
          return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
        },
      );
      return {
        title: `含「${TYPE_MAP[target].label}」的组合`,
        exactMatches: matching.filter((p) => sameTypeSet(p.types, selectedTypes)),
        items: matching,
      };
    }

    const exactMatches = findExactDefensePresets(selectedTypes);
    const related = POKEMON_PRESETS.filter(
      (p) =>
        !sameTypeSet(p.types, selectedTypes) &&
        p.types.some((t) => selectedTypes.includes(t)),
    ).sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

    return {
      title: "相关组合",
      exactMatches,
      items: related,
    };
  }, [selectedTypes]);

  const attackState = useMemo(() => {
    if (selectedTypes.length === 0) {
      return {
        title: "经典打击面",
        items: ATTACK_PRESETS.filter((p) => p.featured),
      };
    }

    const containingAll = ATTACK_PRESETS.filter((p) =>
      selectedTypes.every((t) => p.types.includes(t)),
    );
    const containingAny = ATTACK_PRESETS.filter(
      (p) =>
        !selectedTypes.every((t) => p.types.includes(t)) &&
        selectedTypes.some((t) => p.types.includes(t)),
    );
    const merged = [...containingAll, ...containingAny];

    if (merged.length === 0) {
      return {
        title: "经典打击面",
        items: ATTACK_PRESETS.filter((p) => p.featured),
      };
    }

    return {
      title: "关联打击面",
      items: merged,
    };
  }, [selectedTypes]);

  const isDefenseActive = (preset: PokemonPreset) =>
    sameTypeSet(preset.types, selectedTypes) && ability === (preset.ability ?? "none");

  if (mode === "defense") {
    const visible = expanded
      ? defenseState.items
      : defenseState.items.slice(0, INITIAL_VISIBLE_COUNT);

    return (
      <div className="space-y-3">
        {selectedTypes.length === 2 && defenseState.exactMatches.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-well px-3 py-2 text-xs">
            <span className="text-ink-secondary">
              代表：
              <strong className="font-semibold text-ink">
                {defenseState.exactMatches.map((m) => m.name).join("、")}
              </strong>
            </span>
            <div className="flex items-center gap-1.5">
              {defenseState.exactMatches.map((match) => {
                if (!match.ability) return null;
                const abInfo = DEFENSIVE_ABILITIES.find((a) => a.id === match.ability);
                if (!abInfo) return null;
                const applied = ability === match.ability;
                return (
                  <button
                    key={match.id}
                    type="button"
                    onClick={() =>
                      onAbilityChange(applied ? "none" : (match.ability ?? "none"))
                    }
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                      applied
                        ? "toggle-active"
                        : "border-line bg-surface text-accent hover:border-accent hover:bg-accent-soft"
                    }`}
                  >
                    {applied ? abInfo.label : `+ ${abInfo.label}`}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  onPreviewTypes(null);
                  onClearDefense();
                }}
                aria-label="取消当前组合"
                className="inline-flex h-5 w-5 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-hover hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              {defenseState.title}
              <span className="ml-1 font-mono font-normal tabular-nums text-ink-muted">
                · {defenseState.items.length}
              </span>
            </span>
            {defenseState.items.length > INITIAL_VISIBLE_COUNT && (
              <button
                type="button"
                onClick={toggleExpanded}
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-accent hover:underline"
              >
                {expanded ? (
                  <>
                    收起 <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    全部 <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            )}
          </div>

          <div
            className="mt-2.5 grid grid-cols-2 gap-1.5"
            onMouseLeave={() => onPreviewTypes(null)}
          >
            {visible.map((preset) => {
              const active = isDefenseActive(preset);
              const linkedToHover =
                hoveredGridType !== null &&
                !selectedTypes.includes(hoveredGridType) &&
                preset.types.includes(hoveredGridType);
              const abLabel = preset.ability
                ? DEFENSIVE_ABILITIES.find((a) => a.id === preset.ability)?.label
                : null;

              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onMouseEnter={() => {
                    if (!active) onPreviewTypes([...preset.types]);
                  }}
                  onMouseLeave={() => onPreviewTypes(null)}
                  onFocus={(e) => {
                    if (!active && e.currentTarget.matches(":focus-visible")) {
                      onPreviewTypes([...preset.types]);
                    }
                  }}
                  onBlur={() => onPreviewTypes(null)}
                  onClick={() => {
                    onPreviewTypes(null);
                    onApplyDefensePreset(preset);
                    onCommit?.();
                  }}
                  title={`${preset.name} (${preset.types.map((t) => TYPE_MAP[t].label).join("/")}${abLabel ? ` · ${abLabel}` : ""})`}
                  className={`flex h-10 min-w-0 items-center justify-between gap-1.5 rounded-xl border px-2.5 text-left transition-colors duration-150 ${
                    active
                      ? "toggle-active"
                      : linkedToHover
                        ? "border-accent bg-accent-soft text-ink"
                        : "border-line bg-control text-ink hover:border-line-strong hover:bg-hover"
                  }`}
                >
                  <span className="truncate text-xs font-semibold">{preset.name}</span>
                  <span className="inline-flex shrink-0 items-center gap-0.5">
                    {preset.types.map((t) => (
                      <span
                        key={t}
                        className="inline-flex h-[18px] w-[18px] items-center justify-center rounded-[5px]"
                        style={{ backgroundColor: TYPE_MAP[t].color }}
                      >
                        <TypeIcon typeKey={t} size={11} />
                      </span>
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const visibleAttack = expanded
    ? attackState.items
    : attackState.items.slice(0, INITIAL_VISIBLE_COUNT);

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-ink-secondary">
          {attackState.title}
          <span className="ml-1 font-mono font-normal tabular-nums text-ink-muted">
            · {attackState.items.length}
          </span>
        </span>
        {attackState.items.length > INITIAL_VISIBLE_COUNT && (
          <button
            type="button"
            onClick={toggleExpanded}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-accent hover:underline"
          >
            {expanded ? (
              <>
                收起 <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                全部 <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        )}
      </div>

      <div
        className="mt-2.5 grid grid-cols-2 gap-1.5"
        onMouseLeave={() => onPreviewTypes(null)}
      >
        {visibleAttack.map((preset) => {
          const active = sameTypeSet(preset.types, selectedTypes);
          const linkedToHover =
            hoveredGridType !== null &&
            !selectedTypes.includes(hoveredGridType) &&
            preset.types.includes(hoveredGridType);

          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onMouseEnter={() => {
                if (!active) onPreviewTypes([...preset.types]);
              }}
              onMouseLeave={() => onPreviewTypes(null)}
              onFocus={(e) => {
                if (!active && e.currentTarget.matches(":focus-visible")) {
                  onPreviewTypes([...preset.types]);
                }
              }}
              onBlur={() => onPreviewTypes(null)}
              onClick={() => {
                onPreviewTypes(null);
                onApplyAttackPreset(preset);
                onCommit?.();
              }}
              title={`${preset.label} · ${preset.note}`}
              className={`flex h-10 min-w-0 items-center justify-between gap-1.5 rounded-xl border px-2.5 text-left transition-colors duration-150 ${
                active
                  ? "toggle-active"
                  : linkedToHover
                    ? "border-accent bg-accent-soft text-ink"
                    : "border-line bg-control text-ink hover:border-line-strong hover:bg-hover"
              }`}
            >
              <span className="truncate text-xs font-semibold">{preset.label}</span>
              <span className="inline-flex shrink-0 items-center gap-0.5">
                {preset.types.map((t) => (
                  <span
                    key={t}
                    className="inline-flex h-4 w-4 items-center justify-center rounded-[4px]"
                    style={{ backgroundColor: TYPE_MAP[t].color }}
                  >
                    <TypeIcon typeKey={t} size={10} />
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
