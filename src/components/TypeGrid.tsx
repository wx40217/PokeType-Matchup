import { POKEMON_TYPES, type PokemonTypeKey } from "../data/typeChart";
import { TypeIcon } from "./TypePlate";

interface TypeGridProps {
  selectedTypes: PokemonTypeKey[];
  previewTypes: PokemonTypeKey[] | null;
  onToggleType: (key: PokemonTypeKey) => void;
  onHoverType: (key: PokemonTypeKey | null) => void;
}

export function TypeGrid({
  selectedTypes,
  previewTypes,
  onToggleType,
  onHoverType,
}: TypeGridProps) {
  return (
    <div
      role="group"
      aria-label="18种宝可梦属性"
      className="keypad-grid"
      onMouseLeave={() => onHoverType(null)}
    >
      {POKEMON_TYPES.map((type) => {
        const orderIndex = selectedTypes.indexOf(type.key);
        const isSelected = orderIndex !== -1;
        const isPreviewed = previewTypes !== null && previewTypes.includes(type.key);
        const willBeReplaced = previewTypes !== null && isSelected && !isPreviewed;

        return (
          <button
            key={type.key}
            type="button"
            onClick={() => onToggleType(type.key)}
            onMouseEnter={() => onHoverType(type.key)}
            aria-pressed={isSelected}
            data-selected={isSelected ? "true" : undefined}
            data-preview={!isSelected && isPreviewed ? "true" : undefined}
            data-replacing={willBeReplaced ? "true" : undefined}
            className="type-key keypad-key relative border font-semibold leading-none tracking-tight"
            style={
              {
                "--tc": type.color,
                "--tc-text": type.textColor,
              } as React.CSSProperties
            }
          >
            {/* Internal corner order numeral (zero overflow or neighbor collision) */}
            <span
              aria-hidden={!isSelected}
              aria-label={isSelected ? `第 ${orderIndex + 1} 属性` : undefined}
              className="type-key__order keypad-key__order pointer-events-none absolute font-mono font-bold leading-none tabular-nums"
            >
              {isSelected ? orderIndex + 1 : ""}
            </span>

            <span className="type-key__icon keypad-key__icon inline-flex shrink-0 items-center justify-center">
              <TypeIcon typeKey={type.key} size={12} />
            </span>
            <span className="truncate">{type.label}</span>
          </button>
        );
      })}
    </div>
  );
}
