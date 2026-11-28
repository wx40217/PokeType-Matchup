import { useRef } from "react";
import { Layers, RotateCcw, Search, Shield } from "lucide-react";
import {
  DEFENSIVE_ABILITIES,
  type DefensiveAbilityId,
  type PokemonTypeKey,
} from "../data/typeChart";
import type { AttackPreset, PokemonPreset } from "../data/presets";
import { TypeGrid } from "./TypeGrid";
import { UtilitySheet, type UtilitySheetTab } from "./UtilitySheet";

interface TypeKeypadPanelProps {
  mode: "defense" | "attack";
  selectedTypes: PokemonTypeKey[];
  maxSelection: number;
  ability: DefensiveAbilityId;
  canClear: boolean;
  previewTypes: PokemonTypeKey[] | null;
  hoveredGridType: PokemonTypeKey | null;
  activeSheet: UtilitySheetTab | null;
  onSheetChange: (tab: UtilitySheetTab | null) => void;
  onToggleType: (key: PokemonTypeKey) => void;
  onHoverGridType: (key: PokemonTypeKey | null) => void;
  onPreviewTypes: (types: PokemonTypeKey[] | null) => void;
  onApplyDefensePreset: (preset: PokemonPreset) => void;
  onApplyAttackPreset: (preset: AttackPreset) => void;
  onAbilityChange: (ability: DefensiveAbilityId) => void;
  onClear: () => void;
}

export function TypeKeypadPanel({
  mode,
  selectedTypes,
  maxSelection,
  ability,
  canClear,
  previewTypes,
  hoveredGridType,
  activeSheet,
  onSheetChange,
  onToggleType,
  onHoverGridType,
  onPreviewTypes,
  onApplyDefensePreset,
  onApplyAttackPreset,
  onAbilityChange,
  onClear,
}: TypeKeypadPanelProps) {
  const anchorRef = useRef<HTMLDivElement | null>(null);

  const activeAbilityInfo =
    ability !== "none"
      ? DEFENSIVE_ABILITIES.find((a) => a.id === ability)
      : null;

  const toggleSheet = (tab: UtilitySheetTab) => {
    onSheetChange(activeSheet === tab ? null : tab);
  };

  return (
    <div ref={anchorRef} className="keypad-pane">
      <div className="keypad-scroll">
        <section
          aria-label={mode === "defense" ? "选择防守属性" : "选择招式属性"}
          className="surface-card rounded-2xl p-2 sm:p-3"
        >
          {/* Tall Desktop Caption + Selection Counter */}
          <div className="keypad-caption mb-2 items-center justify-between gap-2 px-0.5">
            <span className="text-xs font-semibold text-ink-secondary">
              {mode === "defense" ? "点选 1–2 个防守属性" : "点选 1–4 个招式属性（配招）"}
            </span>
            <span className="font-mono text-[11px] font-semibold tabular-nums text-ink-muted">
              {selectedTypes.length}/{maxSelection}
            </span>
          </div>

          {/* 18-Type Tactile Keypad (6×3 portrait / 3×6 landscape, tablet & PC) */}
          <TypeGrid
            selectedTypes={selectedTypes}
            previewTypes={previewTypes}
            onToggleType={onToggleType}
            onHoverType={onHoverGridType}
          />

          {/* Single-Row Height-Adaptive Utility Action Bar */}
          <div className="mt-1.5 flex items-center gap-1.5 border-t border-line pt-1.5 lg:mt-2.5 lg:pt-2.5">
            <button
              type="button"
              aria-expanded={activeSheet === "search"}
              onClick={() => toggleSheet("search")}
              className={`inline-flex h-[var(--utility-bar-h)] flex-1 items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                activeSheet === "search"
                  ? "toggle-active"
                  : "border-line bg-control text-ink-secondary hover:border-line-strong hover:bg-hover hover:text-ink"
              }`}
            >
              <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <span>搜索</span>
              <kbd className="keycap ml-0.5 hidden rounded px-1 py-0.5 font-mono text-[10px] font-semibold leading-none text-ink-muted lg:inline-block">
                /
              </kbd>
            </button>

            <button
              type="button"
              aria-expanded={activeSheet === "presets"}
              onClick={() => toggleSheet("presets")}
              className={`inline-flex h-[var(--utility-bar-h)] flex-1 items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                activeSheet === "presets"
                  ? "toggle-active"
                  : "border-line bg-control text-ink-secondary hover:border-line-strong hover:bg-hover hover:text-ink"
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <span>组合</span>
            </button>

            {mode === "defense" && (
              <button
                type="button"
                aria-expanded={activeSheet === "ability"}
                onClick={() => toggleSheet("ability")}
                className={`inline-flex h-[var(--utility-bar-h)] flex-1 items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                  activeSheet === "ability" || activeAbilityInfo
                    ? "toggle-active"
                    : "border-line bg-control text-ink-secondary hover:border-line-strong hover:bg-hover hover:text-ink"
                }`}
              >
                <Shield className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                <span className="truncate">
                  {activeAbilityInfo ? activeAbilityInfo.label : "特性"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onClear}
              disabled={!canClear}
              aria-label="清空已选属性"
              title="清空 (Esc)"
              className={`inline-flex h-[var(--utility-bar-h)] w-[var(--utility-bar-h)] shrink-0 items-center justify-center rounded-xl border transition-colors duration-150 ${
                canClear
                  ? "border-line bg-control text-ink-secondary hover:border-line-strong hover:bg-hover hover:text-ink"
                  : "cursor-not-allowed border-transparent bg-transparent text-ink-muted/35"
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
        </section>

        {/* Quiet Shortcut Hint tucked inside tall desktop left rail (0px cost on mobile/short screens) */}
        <div className="desktop-footer-hint mt-3 flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-ink-muted">
          <span>Gen 6–9 属性表</span>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <kbd className="keycap rounded px-1 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary">
                1-3
              </kbd>
              切换
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="keycap rounded px-1 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary">
                /
              </kbd>
              搜索
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="keycap rounded px-1 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary">
                Esc
              </kbd>
              清空
            </span>
          </div>
        </div>
      </div>

      {/* Adaptive Auxiliary Sheet: Bottom Sheet in Portrait, Floating Side Popover in Split Workbench */}
      <UtilitySheet
        activeTab={activeSheet}
        onTabChange={(tab) => onSheetChange(tab)}
        onClose={() => onSheetChange(null)}
        anchorRef={anchorRef}
        mode={mode}
        selectedTypes={selectedTypes}
        ability={ability}
        hoveredGridType={hoveredGridType}
        onToggleType={onToggleType}
        onPreviewTypes={onPreviewTypes}
        onApplyDefensePreset={onApplyDefensePreset}
        onApplyAttackPreset={onApplyAttackPreset}
        onAbilityChange={onAbilityChange}
        onClearDefense={onClear}
      />
    </div>
  );
}
