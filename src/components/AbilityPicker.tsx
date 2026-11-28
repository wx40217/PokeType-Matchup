import {
  DEFENSIVE_ABILITIES,
  type DefensiveAbilityId,
  type PokemonTypeKey,
} from "../data/typeChart";

interface AbilityPickerProps {
  ability: DefensiveAbilityId;
  selectedTypes: PokemonTypeKey[];
  onChange: (ability: DefensiveAbilityId) => void;
  onCommit?: () => void;
}

export function AbilityPicker({
  ability,
  selectedTypes,
  onChange,
  onCommit,
}: AbilityPickerProps) {
  const allAbilities = DEFENSIVE_ABILITIES.filter((a) => a.id !== "none");
  const activeInfo = DEFENSIVE_ABILITIES.find((a) => a.id === ability);

  // Subtle relevance ordering: active ability first, then contextually common ones for selected types
  const sortedAbilities = [...allAbilities].sort((a, b) => {
    const score = (id: DefensiveAbilityId) => {
      if (id === ability) return 3;
      if (id === "purifying-salt" && selectedTypes.includes("rock")) return 2;
      if (
        id === "levitate" &&
        (selectedTypes.includes("electric") ||
          selectedTypes.includes("steel") ||
          selectedTypes.includes("poison") ||
          selectedTypes.includes("ghost"))
      ) {
        return 2;
      }
      if (
        (id === "water-absorb" || id === "dry-skin") &&
        (selectedTypes.includes("water") || selectedTypes.includes("ground"))
      ) {
        return 1;
      }
      if (id === "flash-fire" && selectedTypes.includes("fire")) return 1;
      if (id === "volt-absorb" && selectedTypes.includes("electric")) return 1;
      return 0;
    };
    return score(b.id) - score(a.id);
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 truncate text-xs">
          {ability !== "none" && activeInfo ? (
            <span className="font-semibold text-accent">
              当前生效：{activeInfo.label} · {activeInfo.effectText}
            </span>
          ) : (
            <span className="text-ink-muted">点选会改变承伤倍率的特性</span>
          )}
        </div>

        {ability !== "none" && (
          <button
            type="button"
            onClick={() => onChange("none")}
            className="shrink-0 text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
          >
            清除
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {sortedAbilities.map((opt) => {
          const active = ability === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                const next = active ? "none" : opt.id;
                onChange(next);
                if (next !== "none") onCommit?.();
              }}
              className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors duration-150 ${
                active
                  ? "toggle-active"
                  : "border-line bg-control text-ink hover:border-line-strong hover:bg-hover"
              }`}
            >
              <span className="text-[13px] font-semibold">{opt.label}</span>
              <span
                className={`truncate text-[11px] ${
                  active ? "text-accent/85" : "text-ink-muted"
                }`}
              >
                {opt.effectText}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
