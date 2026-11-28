import { useState } from "react";
import { ArrowRight, Pin, X } from "lucide-react";
import {
  POKEMON_TYPES,
  TYPE_CHART,
  TYPE_MAP,
  type PokemonTypeKey,
} from "../data/typeChart";
import { formatMultiplierText, getMultiplierSemantic } from "../utils/effectiveness";
import { TypeIcon } from "./TypePlate";

interface MatrixViewProps {
  onSelectAttackType: (key: PokemonTypeKey) => void;
  onSelectDefenseType: (key: PokemonTypeKey) => void;
}

interface MatrixCoord {
  attacker: PokemonTypeKey;
  defender: PokemonTypeKey;
}

export function MatrixView({
  onSelectAttackType,
  onSelectDefenseType,
}: MatrixViewProps) {
  const [hovered, setHovered] = useState<MatrixCoord | null>(null);
  const [pinned, setPinned] = useState<MatrixCoord | null>(null);

  const activePair = hovered ?? pinned;
  const isShowingPinned = hovered === null && pinned !== null;
  const activeMultiplier = activePair
    ? (TYPE_CHART[activePair.attacker][activePair.defender] ?? 1)
    : null;
  const activeSemantic =
    activeMultiplier !== null ? getMultiplierSemantic(activeMultiplier, "attack") : null;

  return (
    <section
      aria-label="18×18 完整属性相克矩阵"
      className="surface-card flex h-full min-h-0 flex-col rounded-2xl p-3 sm:p-5"
    >
      {/* Top Bar: Live Crosshair Readout + Semantic Legend */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-line pb-3">
        <div className="flex min-h-[28px] flex-wrap items-center gap-2">
          {activePair && activeMultiplier !== null && activeSemantic ? (
            <>
              <span
                className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold"
                style={{
                  backgroundColor: TYPE_MAP[activePair.attacker].color,
                  color: TYPE_MAP[activePair.attacker].textColor,
                }}
              >
                <TypeIcon typeKey={activePair.attacker} size={13} />
                {TYPE_MAP[activePair.attacker].label}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
              <span
                className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold"
                style={{
                  backgroundColor: TYPE_MAP[activePair.defender].color,
                  color: TYPE_MAP[activePair.defender].textColor,
                }}
              >
                <TypeIcon typeKey={activePair.defender} size={13} />
                {TYPE_MAP[activePair.defender].label}
              </span>
              <span className="ml-1 font-mono text-base font-bold tabular-nums text-ink">
                {formatMultiplierText(activeMultiplier)}
              </span>
              <span className="text-xs font-medium text-ink-secondary">
                {activeSemantic.label}
              </span>

              {isShowingPinned && (
                <button
                  type="button"
                  onClick={() => setPinned(null)}
                  className="ml-1 inline-flex items-center gap-1 rounded-md border border-line bg-control px-2 py-0.5 text-[11px] font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:bg-hover hover:text-ink"
                >
                  <Pin className="h-3 w-3 text-accent" />
                  已锁定
                  <X className="h-3 w-3" />
                </button>
              )}

              <span className="hidden text-line-strong sm:inline">|</span>
              <button
                type="button"
                onClick={() => onSelectAttackType(activePair.attacker)}
                className="text-xs font-semibold text-accent hover:underline"
              >
                查「{TYPE_MAP[activePair.attacker].label}」打击面
              </button>
              <span className="text-ink-muted">·</span>
              <button
                type="button"
                onClick={() => onSelectDefenseType(activePair.defender)}
                className="text-xs font-semibold text-accent hover:underline"
              >
                查「{TYPE_MAP[activePair.defender].label}」防守
              </button>
            </>
          ) : (
            <span className="text-xs font-medium text-ink-secondary">
              行表示攻击属性，列表示防守属性 · 点击行/列标题跳转查询，点击格子锁定对照
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3.5 text-xs font-medium text-ink-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="matrix-cell-2x inline-flex h-5 w-6 items-center justify-center rounded-md font-mono text-[11px] font-bold">
              2
            </span>
            绝佳
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="matrix-cell-half inline-flex h-5 w-6 items-center justify-center rounded-md font-mono text-[11px] font-bold">
              ½
            </span>
            不佳
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="matrix-cell-0x inline-flex h-5 w-6 items-center justify-center rounded-md font-mono text-[11px] font-bold">
              0
            </span>
            无效
          </span>
        </div>
      </div>

      {/* 2D Scrollable Matrix Table with Sticky Column & Row Headers */}
      <div className="result-pane mt-2.5 flex-1 min-h-0 overflow-auto pb-1">
        <table
          className="w-full min-w-[740px] border-separate border-spacing-1 text-center"
          onMouseLeave={() => setHovered(null)}
        >
          <thead>
            <tr>
              <th className="sticky left-0 top-0 z-30 rounded-md bg-surface px-2 py-1.5 text-left text-[11px] font-semibold text-ink-muted">
                攻 ↓ 防 →
              </th>
              {POKEMON_TYPES.map((def) => {
                const isColActive = activePair?.defender === def.key;
                return (
                  <th key={def.key} className="sticky top-0 z-20 bg-surface p-0">
                    <button
                      type="button"
                      onClick={() => onSelectDefenseType(def.key)}
                      title={`查询「${def.label}」防守承伤`}
                      className={`flex w-full flex-col items-center justify-center gap-0.5 rounded-md px-1 py-1.5 text-[11px] font-bold transition-opacity hover:opacity-90 ${
                        isColActive ? "ring-2 ring-ink ring-offset-1 ring-offset-surface" : ""
                      }`}
                      style={{
                        backgroundColor: def.color,
                        color: def.textColor,
                      }}
                    >
                      <TypeIcon typeKey={def.key} size={13} />
                      <span>{def.shortLabel}</span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {POKEMON_TYPES.map((atk) => {
              const isRowActive = activePair?.attacker === atk.key;
              return (
                <tr key={atk.key}>
                  <th className="sticky left-0 z-10 bg-surface p-0 pr-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectAttackType(atk.key)}
                      title={`查询「${atk.label}」攻击打击面`}
                      className={`flex h-8 w-full min-w-[76px] items-center justify-between gap-1 rounded-md px-2 text-xs font-bold transition-opacity hover:opacity-90 ${
                        isRowActive ? "ring-2 ring-ink ring-offset-1 ring-offset-surface" : ""
                      }`}
                      style={{
                        backgroundColor: atk.color,
                        color: atk.textColor,
                      }}
                    >
                      <span className="truncate">{atk.label}</span>
                      <TypeIcon typeKey={atk.key} size={13} />
                    </button>
                  </th>

                  {POKEMON_TYPES.map((def) => {
                    const value = TYPE_CHART[atk.key][def.key] ?? 1;
                    const isExact =
                      activePair?.attacker === atk.key &&
                      activePair?.defender === def.key;
                    const isPinnedExact =
                      pinned?.attacker === atk.key && pinned?.defender === def.key;
                    const isCrosshair =
                      activePair !== null &&
                      (activePair.attacker === atk.key ||
                        activePair.defender === def.key);

                    let cellClasses = isCrosshair
                      ? "bg-hover text-ink-muted"
                      : "bg-well text-transparent";
                    let cellLabel = "";

                    if (value === 2) {
                      cellClasses = "matrix-cell-2x";
                      cellLabel = "2";
                    } else if (value === 0.5) {
                      cellClasses = "matrix-cell-half";
                      cellLabel = "½";
                    } else if (value === 0) {
                      cellClasses = "matrix-cell-0x";
                      cellLabel = "0";
                    }

                    return (
                      <td key={def.key} className="p-0">
                        <button
                          type="button"
                          onMouseEnter={() =>
                            setHovered({ attacker: atk.key, defender: def.key })
                          }
                          onClick={() =>
                            setPinned((prev) =>
                              prev?.attacker === atk.key && prev?.defender === def.key
                                ? null
                                : { attacker: atk.key, defender: def.key },
                            )
                          }
                          aria-label={`${atk.label}攻击${def.label}：${formatMultiplierText(value)}`}
                          className={`flex h-8 w-full min-w-[30px] items-center justify-center rounded-md font-mono text-xs font-bold tabular-nums transition-colors duration-100 ${cellClasses} ${
                            isExact || isPinnedExact
                              ? "ring-2 ring-ink ring-offset-1 ring-offset-surface"
                              : !isCrosshair && activePair
                                ? "opacity-75"
                                : ""
                          }`}
                        >
                          {cellLabel || (isExact ? "1" : isCrosshair ? "·" : "")}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
