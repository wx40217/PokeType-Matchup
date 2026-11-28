import { useEffect, useMemo, useRef, useState } from "react";
import { Layers, Search, Shield, X } from "lucide-react";
import {
  DEFENSIVE_ABILITIES,
  POKEMON_TYPES,
  TYPE_MAP,
  type DefensiveAbilityId,
  type PokemonTypeKey,
} from "../data/typeChart";
import {
  POKEMON_PRESETS,
  type AttackPreset,
  type PokemonPreset,
} from "../data/presets";
import { PresetStrip } from "./PresetStrip";
import { AbilityPicker } from "./AbilityPicker";
import { TypeIcon } from "./TypePlate";

export type UtilitySheetTab = "search" | "presets" | "ability";

interface UtilitySheetProps {
  activeTab: UtilitySheetTab | null;
  onTabChange: (tab: UtilitySheetTab) => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLDivElement | null>;
  mode: "defense" | "attack";
  selectedTypes: PokemonTypeKey[];
  ability: DefensiveAbilityId;
  hoveredGridType: PokemonTypeKey | null;
  onToggleType: (key: PokemonTypeKey) => void;
  onPreviewTypes: (types: PokemonTypeKey[] | null) => void;
  onApplyDefensePreset: (preset: PokemonPreset) => void;
  onApplyAttackPreset: (preset: AttackPreset) => void;
  onAbilityChange: (ability: DefensiveAbilityId) => void;
  onClearDefense: () => void;
}

type SearchOption =
  | { kind: "type"; key: PokemonTypeKey }
  | { kind: "preset"; preset: PokemonPreset };

export function UtilitySheet({
  activeTab,
  onTabChange,
  onClose,
  anchorRef,
  mode,
  selectedTypes,
  ability,
  hoveredGridType,
  onToggleType,
  onPreviewTypes,
  onApplyDefensePreset,
  onApplyAttackPreset,
  onAbilityChange,
  onClearDefense,
}: UtilitySheetProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isOpen = activeTab !== null;

  // Auto-focus search input whenever the search sheet opens
  useEffect(() => {
    if (activeTab === "search") {
      const raf = window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(raf);
    }
    return undefined;
  }, [activeTab]);

  // Capture-phase Escape so closing the sheet never clears selected types in App
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        onPreviewTypes(null);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [isOpen, onClose, onPreviewTypes]);

  // Outside pointerdown closes desktop popover
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (anchorRef.current && !anchorRef.current.contains(target)) {
        onPreviewTypes(null);
        onClose();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen, anchorRef, onClose, onPreviewTypes]);

  const searchOptions = useMemo<SearchOption[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return POKEMON_PRESETS.filter((p) => p.featured)
        .slice(0, 8)
        .map((preset) => ({ kind: "preset", preset }));
    }

    const matchedTypes: SearchOption[] = POKEMON_TYPES.filter(
      (t) =>
        t.label.toLowerCase().includes(q) ||
        t.en.toLowerCase().includes(q) ||
        t.shortLabel === q,
    ).map((t) => ({ kind: "type", key: t.key }));

    const matchedPresets: SearchOption[] = POKEMON_PRESETS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.en.toLowerCase().includes(q) ||
        p.types.map((t) => TYPE_MAP[t].label).join("").includes(q) ||
        p.types.map((t) => TYPE_MAP[t].shortLabel).join("").includes(q),
    )
      .slice(0, 10)
      .map((preset) => ({ kind: "preset", preset }));

    return mode === "defense"
      ? [...matchedPresets, ...matchedTypes]
      : [...matchedTypes, ...matchedPresets];
  }, [query, mode]);

  if (!isOpen) return null;

  const safeIndex =
    searchOptions.length > 0 ? Math.min(activeIndex, searchOptions.length - 1) : 0;

  const commitSearchOption = (option: SearchOption) => {
    if (option.kind === "type") {
      onToggleType(option.key);
    } else if (mode === "defense") {
      onApplyDefensePreset(option.preset);
    } else {
      onApplyAttackPreset({
        id: option.preset.id,
        label: option.preset.name,
        types: option.preset.types,
        note: option.preset.en,
      });
    }
    setQuery("");
    onPreviewTypes(null);
    onClose();
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      if (searchOptions.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % searchOptions.length);
      }
    } else if (e.key === "ArrowUp") {
      if (searchOptions.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + searchOptions.length) % searchOptions.length);
      }
    } else if (e.key === "Enter") {
      if (searchOptions[safeIndex]) {
        e.preventDefault();
        commitSearchOption(searchOptions[safeIndex]);
      }
    }
  };

  const tabs: Array<{ id: UtilitySheetTab; label: string; icon: typeof Search }> = [
    { id: "search", label: "搜索", icon: Search },
    { id: "presets", label: "组合", icon: Layers },
    ...(mode === "defense"
      ? [{ id: "ability" as const, label: "特性", icon: Shield }]
      : []),
  ];

  return (
    <>
      {/* Portrait-only dim backdrop (hidden in Split Workbench mode) */}
      <div
        aria-hidden="true"
        onClick={() => {
          onPreviewTypes(null);
          onClose();
        }}
        className="utility-sheet-backdrop"
      />

      {/* Adaptive Container: Bottom Sheet in Portrait, Side Popover next to Keypad in Split Mode */}
      <div
        role="dialog"
        aria-label={
          activeTab === "search"
            ? "搜索宝可梦或属性"
            : activeTab === "presets"
              ? "常用属性组合"
              : "防御特性选择"
        }
        className="sheet-popover sheet-enter utility-sheet-panel"
      >
        {/* Portrait grab handle */}
        <div className="utility-sheet-handle">
          <span className="h-1 w-10 rounded-full bg-line-strong" />
        </div>

        {/* Sheet Header: Tab Switcher + Close */}
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5">
          <div className="inline-flex items-center gap-1 rounded-xl bg-well p-0.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`inline-flex h-7 items-center gap-1.5 rounded-[10px] px-2.5 text-xs font-semibold transition-colors ${
                    active ? "segment-active" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>{tab.label}</span>
                  {tab.id === "ability" && ability !== "none" && (
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              onPreviewTypes(null);
              onClose();
            }}
            aria-label="关闭面板"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-hover hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Sheet Body */}
        <div className="overflow-y-auto p-4">
          {activeTab === "search" && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={
                    mode === "defense"
                      ? "输入宝可梦或属性（烈咬、水地、steel）"
                      : "输入招式属性或宝可梦（冰、ground）"
                  }
                  aria-label="搜索宝可梦或属性"
                  className="h-11 w-full rounded-xl border border-line bg-well pl-10 pr-9 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent focus:bg-surface lg:h-10 lg:text-[13px]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    aria-label="清除关键词"
                    className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-semibold text-ink-muted">
                  {query.trim() ? `匹配结果 · ${searchOptions.length}` : "热门速选"}
                </p>

                {searchOptions.length === 0 ? (
                  <div className="rounded-xl bg-well px-3 py-6 text-center text-xs text-ink-muted">
                    未找到与「{query.trim()}」匹配的宝可梦或属性
                  </div>
                ) : (
                  <div
                    role="listbox"
                    className="space-y-1"
                    onMouseLeave={() => onPreviewTypes(null)}
                  >
                    {searchOptions.map((opt, idx) => {
                      const highlighted = idx === safeIndex;
                      if (opt.kind === "type") {
                        const info = TYPE_MAP[opt.key];
                        const selected = selectedTypes.includes(opt.key);
                        return (
                          <button
                            key={`type-${opt.key}`}
                            type="button"
                            role="option"
                            aria-selected={highlighted}
                            onMouseEnter={() => {
                              setActiveIndex(idx);
                              onPreviewTypes([opt.key]);
                            }}
                            onClick={() => commitSearchOption(opt)}
                            className={`flex min-h-[42px] w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors ${
                              highlighted ? "bg-hover" : "hover:bg-hover"
                            }`}
                          >
                            <span className="inline-flex items-center gap-2">
                              <span
                                className="inline-flex h-5 w-5 items-center justify-center rounded-md"
                                style={{ backgroundColor: info.color }}
                              >
                                <TypeIcon typeKey={opt.key} size={13} />
                              </span>
                              <span className="font-semibold text-ink">{info.label}</span>
                              <span className="text-xs text-ink-muted">{info.en}</span>
                            </span>
                            <span className="text-xs font-medium text-ink-muted">
                              {selected ? "已选中" : "属性"}
                            </span>
                          </button>
                        );
                      }

                      const { preset } = opt;
                      const abLabel =
                        mode === "defense" && preset.ability
                          ? DEFENSIVE_ABILITIES.find((a) => a.id === preset.ability)?.label
                          : null;

                      return (
                        <button
                          key={`preset-${preset.id}`}
                          type="button"
                          role="option"
                          aria-selected={highlighted}
                          onMouseEnter={() => {
                            setActiveIndex(idx);
                            onPreviewTypes([...preset.types]);
                          }}
                          onClick={() => commitSearchOption(opt)}
                          className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors ${
                            highlighted ? "bg-hover" : "hover:bg-hover"
                          }`}
                        >
                          <div className="min-w-0 truncate">
                            <span className="font-semibold text-ink">{preset.name}</span>
                            <span className="ml-1.5 text-xs text-ink-muted">
                              {preset.en}
                            </span>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-ink-secondary">
                            <span>
                              {preset.types.map((t) => TYPE_MAP[t].shortLabel).join("/")}
                              {abLabel ? ` · ${abLabel}` : ""}
                            </span>
                            <span className="inline-flex items-center gap-0.5">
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
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "presets" && (
            <PresetStrip
              mode={mode}
              selectedTypes={selectedTypes}
              ability={ability}
              hoveredGridType={hoveredGridType}
              onPreviewTypes={onPreviewTypes}
              onApplyDefensePreset={onApplyDefensePreset}
              onApplyAttackPreset={onApplyAttackPreset}
              onAbilityChange={onAbilityChange}
              onClearDefense={onClearDefense}
              onCommit={onClose}
            />
          )}

          {activeTab === "ability" && mode === "defense" && (
            <AbilityPicker
              ability={ability}
              selectedTypes={selectedTypes}
              onChange={onAbilityChange}
              onCommit={onClose}
            />
          )}
        </div>
      </div>
    </>
  );
}
