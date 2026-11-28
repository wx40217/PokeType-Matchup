import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronUp,
  Link2,
  Plus,
  Search,
  Swords,
  X,
} from "lucide-react";
import {
  OFFENSIVE_MODIFIERS,
  TYPE_MAP,
  type OffensiveModifierId,
  type PokemonTypeKey,
} from "../data/typeChart";
import {
  buildAttackAnalysis,
  formatMultiplierText,
  getMultiplierSemantic,
} from "../utils/effectiveness";
import { DualTypePlate, SingleTypePlate, TypeIcon } from "./TypePlate";

interface AttackViewProps {
  selectedTypes: PokemonTypeKey[];
  offensiveMods: OffensiveModifierId[];
  onToggleOffensiveMod: (mod: OffensiveModifierId) => void;
  onRemoveType: (key: PokemonTypeKey) => void;
  onAddType: (key: PokemonTypeKey) => void;
  onInspectDefender: (defenders: PokemonTypeKey[]) => void;
  onSwapToDefense: () => void;
  onCopyShareLink: () => void;
  shareStatus: "idle" | "copied" | "failed";
  onApplyQuickSample: (types: PokemonTypeKey[]) => void;
}

type TargetScope = "single" | "dual" | "all";

const DUAL_COLLAPSE_LIMIT = 14;

const TONE_CLASSES: Record<
  "danger" | "warn" | "neutral" | "good" | "great" | "immune",
  string
> = {
  great: "text-great",
  good: "text-good",
  neutral: "text-ink-secondary",
  warn: "text-warn",
  danger: "text-danger",
  immune: "text-immune",
};

export function AttackView({
  selectedTypes,
  offensiveMods,
  onToggleOffensiveMod,
  onRemoveType,
  onAddType,
  onInspectDefender,
  onSwapToDefense,
  onCopyShareLink,
  shareStatus,
  onApplyQuickSample,
}: AttackViewProps) {
  const [scope, setScope] = useState<TargetScope>("single");
  const [showNeutral, setShowNeutral] = useState(false);
  const [targetFilter, setTargetFilter] = useState("");
  const [expandedBuckets, setExpandedBuckets] = useState<Record<string, boolean>>({});

  const selectionKey = selectedTypes.join(",");

  const analysis = useMemo(() => {
    if (selectedTypes.length === 0) return null;
    return buildAttackAnalysis(selectedTypes, offensiveMods);
  }, [selectedTypes, offensiveMods]);

  const relevantModifiers = useMemo(() => {
    return OFFENSIVE_MODIFIERS.filter(
      (mod) =>
        !mod.relevantTypes ||
        mod.relevantTypes.some((t) => selectedTypes.includes(t)) ||
        offensiveMods.includes(mod.id),
    );
  }, [selectedTypes, offensiveMods]);

  const filterNeedle = targetFilter.trim().toLowerCase();

  const matchesTargetFilter = (defenders: PokemonTypeKey[]) => {
    if (!filterNeedle) return true;
    const labels = defenders.map((k) => TYPE_MAP[k].label).join("");
    const enLabels = defenders.map((k) => TYPE_MAP[k].en.toLowerCase()).join(" ");
    const shorts = defenders.map((k) => TYPE_MAP[k].shortLabel).join("");
    return (
      labels.includes(filterNeedle) ||
      enLabels.includes(filterNeedle) ||
      shorts.includes(filterNeedle)
    );
  };

  if (!analysis || selectedTypes.length === 0) {
    return (
      <section className="surface-card flex min-h-[210px] flex-col items-center justify-center rounded-2xl px-4 py-7 text-center sm:min-h-[280px] sm:px-6 sm:py-10">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-control text-ink-muted">
          <Swords className="h-4.5 w-4.5" strokeWidth={1.8} />
        </span>
        <h2 className="mt-3 text-sm font-bold tracking-tight text-ink sm:text-base">
          点选 1–4 个招式属性，即刻查看打击覆盖与盲点
        </h2>
        <p className="mt-1 max-w-sm text-xs text-ink-secondary">
          选 1 个属性查单属性克制，选 2–4 个招式自动算出盲点并给出补盲建议。
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          {(
            [
              { label: "地面", types: ["ground"] },
              { label: "冰 + 地面", types: ["ice", "ground"] },
              { label: "幽灵 + 格斗", types: ["ghost", "fighting"] },
              { label: "冰 + 电", types: ["ice", "electric"] },
            ] as Array<{ label: string; types: PokemonTypeKey[] }>
          ).map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => onApplyQuickSample(sample.types)}
              className="h-8 rounded-lg border border-line bg-control px-2.5 text-xs font-semibold text-ink transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </section>
    );
  }

  const isMultiMove = selectedTypes.length > 1;

  const scopedBuckets = analysis.buckets
    .map((bucket) => ({
      ...bucket,
      single:
        scope === "dual"
          ? []
          : bucket.single.filter((m) => matchesTargetFilter(m.defenders)),
      dual:
        scope === "single"
          ? []
          : bucket.dual.filter((m) => matchesTargetFilter(m.defenders)),
    }))
    .filter((b) => b.single.length > 0 || b.dual.length > 0);

  const superBuckets = scopedBuckets.filter((b) => b.multiplier > 1);
  const neutralBucket = scopedBuckets.find((b) => b.multiplier === 1);
  const blindBuckets = scopedBuckets
    .filter((b) => b.multiplier < 1)
    .sort((a, b) => a.multiplier - b.multiplier);

  const scopeTotal = scope === "single" ? 18 : scope === "dual" ? 153 : 171;
  const scopeSuper =
    scope === "single"
      ? analysis.superSingle
      : scope === "dual"
        ? analysis.superDual
        : analysis.superSingle + analysis.superDual;
  const scopeBlind =
    scope === "single"
      ? analysis.blindSingle
      : scope === "dual"
        ? analysis.blindDual
        : analysis.blindSingle + analysis.blindDual;
  const scopeNeutral = scopeTotal - scopeSuper - scopeBlind;

  const coverageSegments = [
    { key: "super", count: scopeSuper, colorClass: "bg-great" },
    { key: "neutral", count: scopeNeutral, colorClass: "bg-line-strong" },
    { key: "blind", count: scopeBlind, colorClass: "bg-danger" },
  ].filter((seg) => seg.count > 0);

  const renderBucketItems = (bucket: (typeof scopedBuckets)[number]) => {
    const plateVariant =
      bucket.multiplier === 4
        ? "solid"
        : bucket.multiplier === 0
          ? "immune"
          : bucket.multiplier === 0.25
            ? "tinted"
            : "neutral";
    const bucketId = `${selectionKey}:${scope}:${bucket.multiplier}`;
    const isExpanded =
      Boolean(expandedBuckets[bucketId]) ||
      filterNeedle.length > 0 ||
      bucket.dual.length <= DUAL_COLLAPSE_LIMIT;
    const displayedDual = isExpanded
      ? bucket.dual
      : bucket.dual.slice(0, DUAL_COLLAPSE_LIMIT);
    const hiddenCount = bucket.dual.length - displayedDual.length;

    return (
      <div className="space-y-2.5">
        {bucket.single.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {bucket.single.map((item) => (
              <SingleTypePlate
                key={item.defenders[0]}
                typeKey={item.defenders[0]}
                variant={plateVariant}
                size={scope === "single" ? "md" : "sm"}
                subLabel={isMultiMove ? TYPE_MAP[item.bestMove].shortLabel : undefined}
                onClick={() => onInspectDefender([...item.defenders])}
                title={`点击查看「${TYPE_MAP[item.defenders[0]].label}」防守承伤${
                  isMultiMove ? `（最佳招式：${TYPE_MAP[item.bestMove].label}）` : ""
                }`}
              />
            ))}
          </div>
        )}

        {bucket.dual.length > 0 && (
          <div>
            {scope === "all" && bucket.single.length > 0 && (
              <p className="mb-1.5 text-[11px] font-medium text-ink-muted">
                双属性 · <span className="font-mono tabular-nums">{bucket.dual.length}</span>
              </p>
            )}
            <div className="flex flex-wrap gap-1.5">
              {displayedDual.map((item) => {
                const pair = item.defenders as [PokemonTypeKey, PokemonTypeKey];
                return (
                  <DualTypePlate
                    key={pair.join("-")}
                    types={pair}
                    variant={plateVariant}
                    bestMove={item.bestMove}
                    showBestMove={isMultiMove}
                    onClick={() => onInspectDefender([...pair])}
                    title={`点击查看「${TYPE_MAP[pair[0]].label} / ${TYPE_MAP[pair[1]].label}」防守承伤${
                      isMultiMove ? `（最佳招式：${TYPE_MAP[item.bestMove].label}）` : ""
                    }`}
                  />
                );
              })}
            </div>

            {bucket.dual.length > DUAL_COLLAPSE_LIMIT && !filterNeedle && (
              <button
                type="button"
                onClick={() =>
                  setExpandedBuckets((prev) => ({
                    ...prev,
                    [bucketId]: !prev[bucketId],
                  }))
                }
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
              >
                {isExpanded ? (
                  <>
                    收起 <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    展开其余 {hiddenCount} 个双属性组合{" "}
                    <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      aria-label="攻击打击面分析结果"
      className="surface-card overflow-hidden rounded-2xl"
    >
      {/* Compact Subject Header & Scope Bar */}
      <div className="border-b border-line">
        <div className="space-y-2 px-3 py-2 sm:px-5 sm:py-3">
          {/* Row 1: Selected Move Plates + Inline Actions (never wraps actions to a 2nd row on mobile) */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
              {selectedTypes.map((key) => (
                <SingleTypePlate
                  key={key}
                  typeKey={key}
                  variant="solid"
                  size="md"
                  onRemove={() => onRemoveType(key)}
                />
              ))}

              {relevantModifiers.length > 0 && (
                <div className="flex flex-wrap items-center gap-1 border-l border-line pl-1.5">
                  {relevantModifiers.map((mod) => {
                    const active = offensiveMods.includes(mod.id);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        aria-pressed={active}
                        title={mod.desc}
                        onClick={() => onToggleOffensiveMod(mod.id)}
                        className={`inline-flex h-6 items-center rounded-md border px-2 text-[11px] font-semibold whitespace-nowrap transition-colors duration-150 sm:h-7 sm:rounded-lg sm:text-xs ${
                          active
                            ? "toggle-active"
                            : "border-line bg-control text-ink-secondary hover:border-line-strong hover:bg-hover hover:text-ink"
                        }`}
                      >
                        {mod.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={onSwapToDefense}
                aria-label="切换查看防守"
                title="查防守"
                className="inline-flex h-7 w-7 items-center justify-center gap-1.5 rounded-lg border border-line bg-control text-xs font-semibold text-ink-secondary whitespace-nowrap transition-colors hover:border-line-strong hover:bg-hover hover:text-ink sm:h-8 sm:w-auto sm:px-2.5"
              >
                <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">查防守</span>
              </button>

              <button
                type="button"
                onClick={onCopyShareLink}
                aria-label={shareStatus === "copied" ? "已复制链接" : "复制分享链接"}
                title={shareStatus === "copied" ? "已复制" : "分享"}
                className="inline-flex h-7 w-7 items-center justify-center gap-1.5 rounded-lg border border-line bg-control text-xs font-semibold text-ink-secondary whitespace-nowrap transition-colors hover:border-line-strong hover:bg-hover hover:text-ink sm:h-8 sm:w-auto sm:px-2.5"
              >
                {shareStatus === "copied" ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0 text-good" />
                    <span className="hidden sm:inline">已复制</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden sm:inline">
                      {shareStatus === "failed" ? "失败" : "分享"}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Row 2: Compact Scope Switch + Optional Dual Filter */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="目标类型范围"
              className="inline-flex rounded-lg border border-line bg-well p-0.5 sm:rounded-xl"
            >
              {(
                [
                  { id: "single", label: `单属性 ${analysis.superSingle}/18` },
                  {
                    id: "dual",
                    label:
                      analysis.blindDual > 0
                        ? `双属性 · ${analysis.blindDual}盲点`
                        : `双属性 ${analysis.superDual}/153`,
                  },
                  { id: "all", label: "全部" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setScope(opt.id)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap tabular-nums transition-colors sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs ${
                    scope === opt.id ? "segment-active" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {scope !== "single" && (
              <div className="relative w-full sm:w-44">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  value={targetFilter}
                  onChange={(e) => setTargetFilter(e.target.value)}
                  placeholder="筛选目标（如 钢）"
                  aria-label="筛选结果中的目标属性"
                  className="h-7 w-full rounded-lg border border-line bg-well pl-8 pr-7 text-xs text-ink placeholder:text-ink-muted transition-colors focus:border-accent focus:bg-surface sm:h-8 sm:rounded-xl"
                />
                {targetFilter && (
                  <button
                    type="button"
                    onClick={() => setTargetFilter("")}
                    aria-label="清除目标筛选"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Flush 2px Coverage Proportion Hairline */}
        <div
          className="flex h-[2px] w-full gap-0.5"
          role="img"
          aria-label={`克制 ${scopeSuper}，正常 ${scopeNeutral}，盲点 ${scopeBlind}`}
        >
          {coverageSegments.map((seg) => (
            <div
              key={seg.key}
              className={`h-full transition-all duration-300 ${seg.colorClass}`}
              style={{ width: `${(seg.count / scopeTotal) * 100}%` }}
            />
          ))}
        </div>
      </div>

      {/* Two-Half Verdict Grid: Container-aware 2-column split when result pane >= 540px */}
      <div className="grid grid-cols-1 divide-y divide-line @[540px]:grid-cols-2 @[540px]:divide-x @[540px]:divide-y-0">
        {/* Super Effective */}
        <div className="px-3 py-2.5 sm:p-5">
          <div className="mb-2 flex items-baseline justify-between gap-2 sm:mb-3">
            <h3 className="text-xs font-bold tracking-tight text-good sm:text-[13px]">
              克制有效 · 优先打击
            </h3>
            <span className="font-mono text-sm font-bold leading-none tabular-nums text-good sm:text-base">
              {scopeSuper}
              <span className="ml-0.5 text-xs font-medium text-ink-muted">
                /{scopeTotal}
              </span>
            </span>
          </div>

          {superBuckets.length === 0 ? (
            <div className="py-4 text-center text-xs font-medium text-ink-muted sm:py-8">
              {filterNeedle
                ? `没有包含「${targetFilter.trim()}」的克制目标`
                : "当前招式没有 2× 以上克制目标"}
            </div>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {superBuckets.map((bucket) => {
                const semantic = getMultiplierSemantic(bucket.multiplier, "attack");
                const count = bucket.single.length + bucket.dual.length;
                return (
                  <div
                    key={bucket.multiplier}
                    className="grid grid-cols-[44px_minmax(0,1fr)] items-start gap-2 sm:grid-cols-[54px_minmax(0,1fr)] sm:gap-2.5"
                  >
                    <div className="flex h-7 items-center sm:h-8">
                      <span
                        title={`${semantic.label}（${count}）`}
                        className={`font-mono font-bold leading-none tracking-tight tabular-nums ${
                          bucket.multiplier === 4
                            ? "text-[20px] sm:text-[24px]"
                            : "text-[16px] sm:text-[19px]"
                        } ${TONE_CLASSES[semantic.tone]}`}
                      >
                        {formatMultiplierText(bucket.multiplier)}
                      </span>
                    </div>
                    {renderBucketItems(bucket)}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Blind Spots + Contextual 1-Click Coverage Recommender */}
        <div className="px-3 py-2.5 sm:p-5">
          <div className="mb-2 flex items-baseline justify-between gap-2 sm:mb-3">
            <h3 className="text-xs font-bold tracking-tight text-danger sm:text-[13px]">
              打不动 · 抵抗与无效盲点
            </h3>
            <span
              className={`font-mono text-sm font-bold leading-none tabular-nums sm:text-base ${
                scopeBlind === 0 ? "text-great" : "text-danger"
              }`}
            >
              {scopeBlind}
            </span>
          </div>

          {blindBuckets.length === 0 ? (
            <div className="py-4 text-center text-xs font-semibold text-great sm:py-7">
              {filterNeedle
                ? `没有包含「${targetFilter.trim()}」的盲点目标`
                : "当前范围零盲点，全部至少 1× 正常打击"}
            </div>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {(() => {
                const hasImmuneBlind = blindBuckets.some((b) => b.multiplier === 0);
                return blindBuckets.map((bucket) => {
                  const semantic = getMultiplierSemantic(bucket.multiplier, "attack");
                  const count = bucket.single.length + bucket.dual.length;
                  const isImmune = bucket.multiplier === 0;
                  const isQuadResist = bucket.multiplier === 0.25;
                  const railScale = isImmune
                    ? "text-[19px] sm:text-[22px]"
                    : isQuadResist && !hasImmuneBlind
                      ? "text-[19px] sm:text-[22px]"
                      : isQuadResist
                        ? "text-[17px] sm:text-[20px]"
                        : "text-[16px] sm:text-[19px]";

                  return (
                    <div
                      key={bucket.multiplier}
                      className="grid grid-cols-[44px_minmax(0,1fr)] items-start gap-2 sm:grid-cols-[54px_minmax(0,1fr)] sm:gap-2.5"
                    >
                      <div className="flex h-7 items-center sm:h-8">
                        <span
                          title={`${semantic.label}（${count}）`}
                          className={`font-mono font-bold leading-none tracking-tight tabular-nums ${railScale} ${TONE_CLASSES[semantic.tone]}`}
                        >
                          {formatMultiplierText(bucket.multiplier)}
                        </span>
                      </div>
                      {renderBucketItems(bucket)}
                    </div>
                  );
                });
              })()}
            </div>
          )}

          {/* Contextual 1-Click Coverage Suggestions */}
          {selectedTypes.length < 4 && analysis.suggestions.length > 0 && (
            <div className="mt-3.5 border-t border-line pt-2.5 sm:mt-4 sm:pt-3">
              <p className="mb-1.5 text-[11px] font-semibold text-ink-secondary sm:text-xs">
                补盲推荐 · 点一下加入招式
              </p>
              <div className="flex flex-wrap gap-1.5">
                {analysis.suggestions.map((item) => {
                  const info = TYPE_MAP[item.type];
                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => onAddType(item.type)}
                      className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-line bg-control pl-1 pr-2 text-xs transition-colors hover:border-accent hover:bg-hover sm:h-8 sm:pl-1.5"
                    >
                      <span
                        className="inline-flex h-[18px] w-[18px] items-center justify-center rounded-[5px] sm:h-5 sm:w-5"
                        style={{ backgroundColor: info.color }}
                      >
                        <TypeIcon typeKey={item.type} size={11} />
                      </span>
                      <span className="font-semibold text-ink">{info.label}</span>
                      <span className="font-mono text-[11px] font-medium tabular-nums text-ink-muted">
                        -{item.resolvedDual}
                        {item.remainingBlindDual === 0 ? " 零盲点" : ""}
                      </span>
                      <Plus className="h-3.5 w-3.5 text-accent" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Collapsible 1× Neutral Strip */}
      {neutralBucket &&
        neutralBucket.single.length + neutralBucket.dual.length > 0 && (
          <div className="border-t border-line">
            <button
              type="button"
              onClick={() => setShowNeutral((prev) => !prev)}
              aria-expanded={showNeutral}
              className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs font-semibold text-ink-secondary transition-colors hover:bg-well/70 sm:px-5 sm:py-2.5"
            >
              <span>
                1× 正常伤害 ·{" "}
                <span className="font-mono tabular-nums">
                  {neutralBucket.single.length + neutralBucket.dual.length}
                </span>{" "}
                个目标
              </span>
              <span className="inline-flex items-center gap-1 text-ink-muted">
                {showNeutral ? (
                  <>
                    收起 <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    展开 <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </span>
            </button>

            {showNeutral && (
              <div className="border-t border-line bg-well/45 px-3 py-2.5 sm:px-5 sm:py-3.5">
                {renderBucketItems(neutralBucket)}
              </div>
            )}
          </div>
        )}
    </section>
  );
}
