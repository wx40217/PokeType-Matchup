import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronUp,
  Link2,
  Shield,
  X,
} from "lucide-react";
import {
  DEFENSIVE_ABILITIES,
  TYPE_MAP,
  type DefensiveAbilityId,
  type PokemonTypeKey,
} from "../data/typeChart";
import { findExactDefensePresets } from "../data/presets";
import {
  buildDefenseAnalysis,
  formatMultiplierText,
  getMultiplierSemantic,
} from "../utils/effectiveness";
import { SingleTypePlate } from "./TypePlate";

interface DefenseViewProps {
  selectedTypes: PokemonTypeKey[];
  ability: DefensiveAbilityId;
  onRemoveType: (key: PokemonTypeKey) => void;
  onClearAbility: () => void;
  onInspectAttacker: (key: PokemonTypeKey) => void;
  onSwapToAttack: () => void;
  onCopyShareLink: () => void;
  shareStatus: "idle" | "copied" | "failed";
  onApplyQuickSample: (types: PokemonTypeKey[]) => void;
}

const TONE_CLASSES: Record<
  "danger" | "warn" | "neutral" | "good" | "great" | "immune",
  string
> = {
  danger: "text-danger",
  warn: "text-warn",
  neutral: "text-ink-secondary",
  good: "text-good",
  great: "text-great",
  immune: "text-immune",
};

export function DefenseView({
  selectedTypes,
  ability,
  onRemoveType,
  onClearAbility,
  onInspectAttacker,
  onSwapToAttack,
  onCopyShareLink,
  shareStatus,
  onApplyQuickSample,
}: DefenseViewProps) {
  const [showNeutral, setShowNeutral] = useState(false);

  const analysis = useMemo(() => {
    if (selectedTypes.length === 0) return null;
    return buildDefenseAnalysis(selectedTypes, ability);
  }, [selectedTypes, ability]);

  const abilityInfo = useMemo(
    () => DEFENSIVE_ABILITIES.find((a) => a.id === ability),
    [ability],
  );

  const matchedPresets = useMemo(
    () => findExactDefensePresets(selectedTypes),
    [selectedTypes],
  );

  if (!analysis || selectedTypes.length === 0) {
    return (
      <section className="surface-card flex min-h-[210px] flex-col items-center justify-center rounded-2xl px-4 py-7 text-center sm:min-h-[280px] sm:px-6 sm:py-10">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-control text-ink-muted">
          <Shield className="h-4.5 w-4.5" strokeWidth={1.8} />
        </span>
        <h2 className="mt-3 text-sm font-bold tracking-tight text-ink sm:text-base">
          点选 1–2 个属性，即刻查看弱点与抗性
        </h2>
        <p className="mt-1 max-w-sm text-xs text-ink-secondary">
          也可点击「搜索」输入宝可梦名称，如烈咬陆鲨、苍响、沼王。
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          {(
            [
              { label: "烈咬陆鲨 · 龙/地", types: ["dragon", "ground"] },
              { label: "苍响 · 钢/妖", types: ["steel", "fairy"] },
              { label: "沼王 · 水/地", types: ["water", "ground"] },
              { label: "多龙巴鲁托 · 龙/幽", types: ["dragon", "ghost"] },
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

  const weakBuckets = analysis.buckets.filter((b) => b.multiplier > 1);
  const neutralBucket = analysis.buckets.find((b) => b.multiplier === 1);
  const defendBuckets = analysis.buckets
    .filter((b) => b.multiplier < 1)
    .sort((a, b) => a.multiplier - b.multiplier);

  const defendTotal = analysis.resistCount + analysis.immuneCount;

  const barSegments = [
    { key: "weak", count: analysis.weakCount, colorClass: "bg-danger" },
    { key: "neutral", count: analysis.neutralCount, colorClass: "bg-line-strong" },
    { key: "resist", count: analysis.resistCount, colorClass: "bg-good" },
    { key: "immune", count: analysis.immuneCount, colorClass: "bg-immune" },
  ].filter((seg) => seg.count > 0);

  return (
    <section
      aria-label="防守承伤分析结果"
      className="surface-card overflow-hidden rounded-2xl"
    >
      {/* Single-Row Subject Header (zero wrapping on mobile) */}
      <div className="border-b border-line">
        <div className="flex items-center justify-between gap-2 px-3 py-2 sm:px-5 sm:py-3">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 sm:gap-2">
            {selectedTypes.map((key) => (
              <SingleTypePlate
                key={key}
                typeKey={key}
                variant="solid"
                size="md"
                onRemove={() => onRemoveType(key)}
              />
            ))}

            {matchedPresets.length > 0 && (
              <h2 className="truncate text-[13px] font-bold tracking-tight text-ink sm:text-[15px]">
                {matchedPresets.map((p) => p.name).join(" / ")}
              </h2>
            )}

            {ability !== "none" && abilityInfo && (
              <button
                type="button"
                onClick={onClearAbility}
                title={`点击移除特性「${abilityInfo.label}」`}
                className="toggle-active inline-flex h-6 items-center gap-1 rounded-md border px-1.5 text-[11px] font-semibold transition-opacity hover:opacity-80 sm:h-7 sm:rounded-lg sm:px-2 sm:text-xs"
              >
                <span>{abilityInfo.label}</span>
                <span className="hidden text-[11px] font-normal opacity-80 sm:inline">
                  · {abilityInfo.effectText}
                </span>
                <X className="h-3 w-3 shrink-0" />
              </button>
            )}
          </div>

          {/* Inline Actions: compact icon-only on mobile so they never consume a 2nd row */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={onSwapToAttack}
              aria-label="切换查看打击面"
              title="查打击面"
              className="inline-flex h-7 w-7 items-center justify-center gap-1.5 rounded-lg border border-line bg-control text-xs font-semibold text-ink-secondary whitespace-nowrap transition-colors hover:border-line-strong hover:bg-hover hover:text-ink sm:h-8 sm:w-auto sm:px-2.5"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">查打击面</span>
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

        {/* Flush 2px 18-Type Proportion Hairline */}
        <div
          className="flex h-[2px] w-full gap-0.5"
          role="img"
          aria-label={`弱点 ${analysis.weakCount}，正常 ${analysis.neutralCount}，抗性 ${analysis.resistCount}，免疫 ${analysis.immuneCount}`}
        >
          {barSegments.map((seg) => (
            <div
              key={seg.key}
              className={`h-full transition-all duration-300 ${seg.colorClass}`}
              style={{ width: `${(seg.count / 18) * 100}%` }}
            />
          ))}
        </div>
      </div>

      {/* Verdict Grid: Container-aware 2-column split when result pane is wide enough (>= 540px) */}
      <div className="grid grid-cols-1 divide-y divide-line @[540px]:grid-cols-2 @[540px]:divide-x @[540px]:divide-y-0">
        {/* Weaknesses */}
        <div className="px-3 py-2.5 sm:p-5">
          <div className="mb-2 flex items-baseline justify-between gap-2 sm:mb-3">
            <div className="flex items-baseline gap-2">
              <h3 className="text-xs font-bold tracking-tight text-danger sm:text-[13px]">
                弱点 · 用这些打它
              </h3>
              {analysis.quadWeakCount > 0 && (
                <span className="font-mono text-[11px] font-semibold tabular-nums text-danger/85">
                  含 {analysis.quadWeakCount}×4倍
                </span>
              )}
            </div>
            <span className="font-mono text-sm font-bold leading-none tabular-nums text-danger sm:text-base">
              {analysis.weakCount}
            </span>
          </div>

          {weakBuckets.length === 0 ? (
            <div className="py-4 text-center text-xs font-medium text-ink-muted sm:py-8">
              当前组合没有任何属性弱点
            </div>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {weakBuckets.map((bucket) => {
                const semantic = getMultiplierSemantic(bucket.multiplier, "defense");
                const isQuad = bucket.multiplier === 4;
                return (
                  <div
                    key={bucket.multiplier}
                    className="grid grid-cols-[44px_minmax(0,1fr)] items-start gap-2 sm:grid-cols-[54px_minmax(0,1fr)] sm:gap-2.5"
                  >
                    <div className="flex h-7 items-center sm:h-8">
                      <span
                        title={`${semantic.label}（${bucket.types.length}）`}
                        className={`font-mono font-bold leading-none tracking-tight tabular-nums ${
                          isQuad
                            ? "text-[20px] sm:text-[24px]"
                            : "text-[16px] sm:text-[19px]"
                        } ${TONE_CLASSES[semantic.tone]}`}
                      >
                        {formatMultiplierText(bucket.multiplier)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {bucket.types.map((attackerKey) => (
                        <SingleTypePlate
                          key={attackerKey}
                          typeKey={attackerKey}
                          variant={isQuad ? "solid" : "neutral"}
                          size="md"
                          onClick={() => onInspectAttacker(attackerKey)}
                          title={`点击反查「${TYPE_MAP[attackerKey].label}」攻击打击面`}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Resistances & Immunities */}
        <div className="px-3 py-2.5 sm:p-5">
          {(() => {
            const immuneBucket = defendBuckets.find((b) => b.multiplier === 0);
            const quadResistBucket = defendBuckets.find((b) => b.multiplier === 0.25);
            const hasImmune = Boolean(immuneBucket);
            const highlights: string[] = [];
            if (immuneBucket) highlights.push(`${immuneBucket.types.length}免疫`);
            if (quadResistBucket) highlights.push(`${quadResistBucket.types.length}×¼倍`);

            return (
              <>
                <div className="mb-2 flex items-baseline justify-between gap-2 sm:mb-3">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-xs font-bold tracking-tight text-good sm:text-[13px]">
                      抗性 & 免疫 · 尽量避开
                    </h3>
                    {highlights.length > 0 && (
                      <span className="font-mono text-[11px] font-semibold tabular-nums text-ink-muted">
                        含 {highlights.join(" · ")}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-sm font-bold leading-none tabular-nums text-good sm:text-base">
                    {defendTotal}
                  </span>
                </div>

                {defendBuckets.length === 0 ? (
                  <div className="py-4 text-center text-xs font-medium text-ink-muted sm:py-8">
                    当前组合没有抗性或免疫属性
                  </div>
                ) : (
                  <div className="space-y-2 sm:space-y-3">
                    {defendBuckets.map((bucket) => {
                      const semantic = getMultiplierSemantic(bucket.multiplier, "defense");
                      const isImmune = bucket.multiplier === 0;
                      const isQuadResist = bucket.multiplier === 0.25;
                      const plateVariant = isImmune
                        ? "immune"
                        : isQuadResist
                          ? "tinted"
                          : "neutral";
                      const railScale = isImmune
                        ? "text-[19px] sm:text-[22px]"
                        : isQuadResist && !hasImmune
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
                              title={`${semantic.label}（${bucket.types.length}）`}
                              className={`font-mono font-bold leading-none tracking-tight tabular-nums ${railScale} ${TONE_CLASSES[semantic.tone]}`}
                            >
                              {formatMultiplierText(bucket.multiplier)}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {bucket.types.map((attackerKey) => (
                              <SingleTypePlate
                                key={attackerKey}
                                typeKey={attackerKey}
                                variant={plateVariant}
                                size="md"
                                onClick={() => onInspectAttacker(attackerKey)}
                                title={`点击反查「${TYPE_MAP[attackerKey].label}」攻击打击面`}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      </div>

      {/* Collapsible 1× Neutral Strip */}
      {neutralBucket && neutralBucket.types.length > 0 && (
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
                {neutralBucket.types.length}
              </span>{" "}
              个属性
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
            <div className="flex flex-wrap gap-1.5 border-t border-line bg-well/45 px-3 py-2.5 sm:px-5 sm:py-3.5">
              {neutralBucket.types.map((attackerKey) => (
                <SingleTypePlate
                  key={attackerKey}
                  typeKey={attackerKey}
                  variant="neutral"
                  size="sm"
                  onClick={() => onInspectAttacker(attackerKey)}
                  title={`点击反查「${TYPE_MAP[attackerKey].label}」攻击打击面`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
