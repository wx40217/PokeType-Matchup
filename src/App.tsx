import { useCallback, useEffect, useRef, useState } from "react";
import { Header } from "./components/Header";
import { TypeKeypadPanel } from "./components/TypeKeypadPanel";
import type { UtilitySheetTab } from "./components/UtilitySheet";
import { DefenseView } from "./components/DefenseView";
import { AttackView } from "./components/AttackView";
import { MatrixView } from "./components/MatrixView";
import { useTheme } from "./hooks/useTheme";
import {
  sameTypeSet,
  type AttackPreset,
  type PokemonPreset,
} from "./data/presets";
import type {
  DefensiveAbilityId,
  OffensiveModifierId,
  PokemonTypeKey,
} from "./data/typeChart";
import {
  buildShareUrl,
  parseUrlState,
  type AppViewMode,
} from "./utils/effectiveness";

export function App() {
  const initialUrl = parseUrlState(window.location.hash, window.location.search);
  const hadInitialUrlState =
    window.location.hash.length > 1 || window.location.search.length > 1;

  const { themeMode, setThemeMode } = useTheme();
  const [mode, setMode] = useState<AppViewMode>(initialUrl.mode ?? "defense");
  const [defenseTypes, setDefenseTypes] = useState<PokemonTypeKey[]>(
    initialUrl.defenseTypes ?? ["dragon", "ground"],
  );
  const [attackTypes, setAttackTypes] = useState<PokemonTypeKey[]>(
    initialUrl.attackTypes ?? ["ice", "ground"],
  );
  const [ability, setAbility] = useState<DefensiveAbilityId>(
    initialUrl.ability ?? "none",
  );
  const [offensiveMods, setOffensiveMods] = useState<OffensiveModifierId[]>([]);
  const [shareStatus, setShareStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [activeSheet, setActiveSheet] = useState<UtilitySheetTab | null>(null);

  // Selection-scoped hover preview (automatically invalidates on any selection/mode change)
  const [hoverPreview, setHoverPreview] = useState<{
    scope: string;
    types: PokemonTypeKey[];
  } | null>(null);
  const [hoveredGridType, setHoveredGridType] = useState<PokemonTypeKey | null>(null);

  const shareTimerRef = useRef<number | null>(null);
  const hasUserInteractedRef = useRef(hadInitialUrlState);

  const activeTypes = mode === "attack" ? attackTypes : defenseTypes;
  const maxSelection = mode === "attack" ? 4 : 2;
  const selectionScopeKey = `${mode}:${activeTypes.join(",")}`;
  const activePreviewTypes =
    hoverPreview && hoverPreview.scope === selectionScopeKey ? hoverPreview.types : null;

  const setScopedPreview = useCallback(
    (types: PokemonTypeKey[] | null) => {
      setHoverPreview(types ? { scope: selectionScopeKey, types } : null);
    },
    [selectionScopeKey],
  );

  // Sync client-side hash URL only after explicit user interaction (never touches query string)
  useEffect(() => {
    if (!hasUserInteractedRef.current) return;
    try {
      const nextUrl = buildShareUrl({ mode, defenseTypes, attackTypes, ability });
      if (nextUrl !== window.location.href) {
        window.history.replaceState(null, "", nextUrl);
      }
    } catch {
      // Ignore history restrictions in sandboxed iframes
    }
  }, [mode, defenseTypes, attackTypes, ability]);

  // Keep state synced when a user navigates or pastes a new #hash link in the same tab
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseUrlState(window.location.hash);
      if (parsed.mode) setMode(parsed.mode);
      if (parsed.defenseTypes) setDefenseTypes(parsed.defenseTypes);
      if (parsed.attackTypes) setAttackTypes(parsed.attackTypes);
      setAbility(parsed.ability ?? "none");
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current) window.clearTimeout(shareTimerRef.current);
    };
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;

      if (isTyping) return;

      if (e.key === "/") {
        e.preventDefault();
        if (mode === "matrix") {
          setMode("defense");
        }
        setActiveSheet("search");
      } else if (e.key === "1") {
        hasUserInteractedRef.current = true;
        setActiveSheet(null);
        setMode("defense");
      } else if (e.key === "2") {
        hasUserInteractedRef.current = true;
        setActiveSheet(null);
        setMode("attack");
      } else if (e.key === "3") {
        hasUserInteractedRef.current = true;
        setActiveSheet(null);
        setMode("matrix");
      } else if (e.key === "Escape") {
        hasUserInteractedRef.current = true;
        setHoverPreview(null);
        if (mode === "defense") {
          setDefenseTypes([]);
          setAbility("none");
        } else if (mode === "attack") {
          setAttackTypes([]);
          setOffensiveMods([]);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode]);

  const handleModeChange = useCallback((nextMode: AppViewMode) => {
    hasUserInteractedRef.current = true;
    setHoverPreview(null);
    setActiveSheet(null);
    setMode(nextMode);
  }, []);

  const handleToggleDefenseType = useCallback((key: PokemonTypeKey) => {
    hasUserInteractedRef.current = true;
    setHoverPreview(null);
    setDefenseTypes((prev) => {
      if (prev.includes(key)) return prev.filter((item) => item !== key);
      if (prev.length < 2) return [...prev, key];
      return [prev[1], key];
    });
  }, []);

  const handleToggleAttackType = useCallback((key: PokemonTypeKey) => {
    hasUserInteractedRef.current = true;
    setHoverPreview(null);
    setAttackTypes((prev) => {
      if (prev.includes(key)) return prev.filter((item) => item !== key);
      if (prev.length < 4) return [...prev, key];
      return [...prev.slice(1), key];
    });
  }, []);

  const handleAddAttackType = useCallback((key: PokemonTypeKey) => {
    hasUserInteractedRef.current = true;
    setAttackTypes((prev) =>
      prev.includes(key) || prev.length >= 4 ? prev : [...prev, key],
    );
  }, []);

  const handleToggleOffensiveMod = useCallback((mod: OffensiveModifierId) => {
    hasUserInteractedRef.current = true;
    setOffensiveMods((prev) =>
      prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod],
    );
  }, []);

  const handleApplyDefensePreset = useCallback(
    (preset: PokemonPreset) => {
      hasUserInteractedRef.current = true;
      setHoverPreview(null);
      const isAlreadyActive =
        sameTypeSet(preset.types, defenseTypes) && ability === (preset.ability ?? "none");
      if (isAlreadyActive) {
        setDefenseTypes([]);
        setAbility("none");
        return;
      }
      setDefenseTypes([...preset.types]);
      setAbility(preset.ability ?? "none");
    },
    [defenseTypes, ability],
  );

  const handleApplyAttackPreset = useCallback(
    (preset: AttackPreset) => {
      hasUserInteractedRef.current = true;
      setHoverPreview(null);
      if (sameTypeSet(preset.types, attackTypes)) {
        setAttackTypes([]);
        return;
      }
      setAttackTypes([...preset.types]);
    },
    [attackTypes],
  );

  const handleClear = useCallback(() => {
    hasUserInteractedRef.current = true;
    setHoverPreview(null);
    if (mode === "defense") {
      setDefenseTypes([]);
      setAbility("none");
    } else if (mode === "attack") {
      setAttackTypes([]);
      setOffensiveMods([]);
    }
  }, [mode]);

  const handleSwapModeWithTypes = useCallback(() => {
    hasUserInteractedRef.current = true;
    setHoverPreview(null);
    setActiveSheet(null);
    if (mode === "defense") {
      if (defenseTypes.length > 0) setAttackTypes([...defenseTypes]);
      setMode("attack");
    } else if (mode === "attack") {
      if (attackTypes.length > 0) {
        setDefenseTypes(attackTypes.slice(0, 2));
        setAbility("none");
      }
      setMode("defense");
    }
  }, [mode, defenseTypes, attackTypes]);

  const handleCopyShareLink = useCallback(async () => {
    const shareUrl = buildShareUrl({ mode, defenseTypes, attackTypes, ability });
    let nextStatus: "copied" | "failed" = "copied";
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        nextStatus = "failed";
      }
    } catch {
      nextStatus = "failed";
    }
    setShareStatus(nextStatus);
    if (shareTimerRef.current) window.clearTimeout(shareTimerRef.current);
    shareTimerRef.current = window.setTimeout(() => setShareStatus("idle"), 1800);
  }, [mode, defenseTypes, attackTypes, ability]);

  const canClear =
    mode === "defense"
      ? defenseTypes.length > 0 || ability !== "none"
      : attackTypes.length > 0 || offensiveMods.length > 0;

  return (
    <div className="app-shell bg-canvas text-ink">
      <Header
        mode={mode}
        onModeChange={handleModeChange}
        themeMode={themeMode}
        onThemeModeChange={setThemeMode}
      />

      <main className="app-main">
        {mode === "matrix" ? (
          <MatrixView
            onSelectAttackType={(key) => {
              hasUserInteractedRef.current = true;
              setAttackTypes([key]);
              setMode("attack");
            }}
            onSelectDefenseType={(key) => {
              hasUserInteractedRef.current = true;
              setDefenseTypes([key]);
              setAbility("none");
              setMode("defense");
            }}
          />
        ) : (
          /* Portrait Mobile: Fixed 6×3 Keypad on top + independently scrolling Result Pane below
             Landscape Phone / Tablet / PC: 2-Column Split Workbench (3×6 Keypad left + scrolling Result right) */
          <div className="app-workspace">
            <TypeKeypadPanel
              mode={mode}
              selectedTypes={activeTypes}
              maxSelection={maxSelection}
              ability={ability}
              canClear={canClear}
              previewTypes={activePreviewTypes}
              hoveredGridType={hoveredGridType}
              activeSheet={activeSheet}
              onSheetChange={setActiveSheet}
              onToggleType={
                mode === "defense" ? handleToggleDefenseType : handleToggleAttackType
              }
              onHoverGridType={setHoveredGridType}
              onPreviewTypes={setScopedPreview}
              onApplyDefensePreset={handleApplyDefensePreset}
              onApplyAttackPreset={handleApplyAttackPreset}
              onAbilityChange={(next) => {
                hasUserInteractedRef.current = true;
                setAbility(next);
              }}
              onClear={handleClear}
            />

            <div className="result-pane @container">
              {mode === "defense" ? (
                <DefenseView
                  selectedTypes={defenseTypes}
                  ability={ability}
                  onRemoveType={handleToggleDefenseType}
                  onClearAbility={() => {
                    hasUserInteractedRef.current = true;
                    setAbility("none");
                  }}
                  onInspectAttacker={(key) => {
                    hasUserInteractedRef.current = true;
                    setActiveSheet(null);
                    setAttackTypes([key]);
                    setMode("attack");
                  }}
                  onSwapToAttack={handleSwapModeWithTypes}
                  onCopyShareLink={handleCopyShareLink}
                  shareStatus={shareStatus}
                  onApplyQuickSample={(types) => {
                    hasUserInteractedRef.current = true;
                    setDefenseTypes(types);
                    setAbility("none");
                  }}
                />
              ) : (
                <AttackView
                  selectedTypes={attackTypes}
                  offensiveMods={offensiveMods}
                  onToggleOffensiveMod={handleToggleOffensiveMod}
                  onRemoveType={handleToggleAttackType}
                  onAddType={handleAddAttackType}
                  onInspectDefender={(defenders) => {
                    hasUserInteractedRef.current = true;
                    setActiveSheet(null);
                    setDefenseTypes(defenders.slice(0, 2));
                    setAbility("none");
                    setMode("defense");
                  }}
                  onSwapToDefense={handleSwapModeWithTypes}
                  onCopyShareLink={handleCopyShareLink}
                  shareStatus={shareStatus}
                  onApplyQuickSample={(types) => {
                    hasUserInteractedRef.current = true;
                    setAttackTypes(types);
                  }}
                />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
