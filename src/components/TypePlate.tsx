import { useState } from "react";
import { X } from "lucide-react";
import { TYPE_MAP, type PokemonTypeKey } from "../data/typeChart";

export type TypePlateVariant = "solid" | "immune" | "tinted" | "neutral";

export function TypeIcon({
  typeKey,
  size = 16,
  className = "",
}: {
  typeKey: PokemonTypeKey;
  size?: number;
  className?: string;
}) {
  const [failedKey, setFailedKey] = useState<PokemonTypeKey | null>(null);
  const info = TYPE_MAP[typeKey];

  if (failedKey === typeKey) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded text-[10px] font-bold leading-none ${className}`}
        style={{ width: size, height: size }}
      >
        {info.shortLabel}
      </span>
    );
  }

  return (
    <img
      src={info.icon}
      alt=""
      width={size}
      height={size}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedKey(typeKey)}
      className={`shrink-0 object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

interface SingleTypePlateProps {
  typeKey: PokemonTypeKey;
  variant?: TypePlateVariant;
  onClick?: () => void;
  onRemove?: () => void;
  title?: string;
  size?: "sm" | "md" | "lg";
  subLabel?: string;
}

export function SingleTypePlate({
  typeKey,
  variant = "neutral",
  onClick,
  onRemove,
  title,
  size = "md",
  subLabel,
}: SingleTypePlateProps) {
  const info = TYPE_MAP[typeKey];

  if (variant === "solid") {
    const sizing =
      size === "lg"
        ? "h-8 px-3 text-[13px] gap-1.5 rounded-lg sm:h-9 sm:px-3.5 sm:text-[14px] sm:rounded-xl"
        : size === "sm"
          ? "h-6 px-2 text-xs gap-1 rounded-md sm:h-7 sm:px-2.5 sm:rounded-lg"
          : "h-7 px-2.5 text-xs gap-1 rounded-lg sm:h-8 sm:px-3 sm:text-[13px] sm:gap-1.5";
    const iconSize = size === "lg" ? 15 : size === "sm" ? 12 : 13;

    if (onRemove) {
      return (
        <span
          className={`inline-flex items-center font-semibold leading-none whitespace-nowrap ${sizing}`}
          style={{
            backgroundColor: info.color,
            color: info.textColor,
          }}
        >
          <TypeIcon typeKey={typeKey} size={iconSize} />
          <span>{info.label}</span>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`移除${info.label}属性`}
            className="ml-0.5 inline-flex h-[18px] w-[18px] items-center justify-center rounded transition-colors hover:bg-black/15"
          >
            <X className="h-3 w-3" strokeWidth={2.4} />
          </button>
        </span>
      );
    }

    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        className={`inline-flex items-center font-semibold leading-none whitespace-nowrap transition-transform duration-150 ${sizing} ${
          onClick ? "cursor-pointer hover:brightness-105 active:scale-[0.97]" : "cursor-default"
        }`}
        style={{
          backgroundColor: info.color,
          color: info.textColor,
        }}
      >
        <TypeIcon typeKey={typeKey} size={iconSize} />
        <span>{info.label}</span>
        {subLabel && (
          <span className="text-[11px] font-medium opacity-80">· {subLabel}</span>
        )}
      </button>
    );
  }

  // Framed icon-square variants: immune (0×), tinted (¼×), neutral (baseline)
  const framedSizing =
    size === "lg"
      ? "h-8 pl-1.5 pr-2.5 text-xs gap-1.5 rounded-lg sm:h-9 sm:pr-3 sm:text-[13px] sm:gap-2 sm:rounded-xl"
      : size === "sm"
        ? "h-6 pl-1 pr-2 text-[11px] gap-1 rounded-md sm:h-7 sm:text-xs sm:gap-1.5 sm:rounded-lg"
        : "h-7 pl-1 pr-2 text-xs gap-1.5 rounded-lg sm:h-8 sm:pl-1.5 sm:pr-2.5 sm:text-[13px]";
  const boxSizing =
    size === "sm"
      ? "h-[18px] w-[18px] rounded-[4px] sm:h-5 sm:w-5 sm:rounded-[5px]"
      : "h-5 w-5 rounded-[5px] sm:h-[22px] sm:w-[22px] sm:rounded-md";
  const iconSize = size === "sm" ? 11 : 12;

  const surfaceClasses =
    variant === "immune"
      ? "plate-immune"
      : variant === "tinted"
        ? "plate-tinted"
        : "border-line bg-control text-ink hover:border-line-strong hover:bg-hover";

  const subLabelClasses =
    variant === "immune"
      ? "text-[11px] font-normal text-[var(--plate-immune-sub)]"
      : "text-[11px] font-normal text-ink-muted";

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      style={
        variant === "tinted"
          ? ({ "--tc": info.color } as React.CSSProperties)
          : undefined
      }
      className={`inline-flex items-center border font-semibold leading-none whitespace-nowrap transition-colors duration-150 ${framedSizing} ${surfaceClasses} ${
        onClick ? "cursor-pointer active:scale-[0.97]" : "cursor-default"
      }`}
    >
      <span
        className={`inline-flex shrink-0 items-center justify-center ${boxSizing}`}
        style={{ backgroundColor: info.color }}
      >
        <TypeIcon typeKey={typeKey} size={iconSize} />
      </span>
      <span>{info.label}</span>
      {subLabel && <span className={subLabelClasses}>· {subLabel}</span>}
    </button>
  );
}

interface DualTypePlateProps {
  types: [PokemonTypeKey, PokemonTypeKey];
  variant?: TypePlateVariant;
  onClick?: () => void;
  title?: string;
  bestMove?: PokemonTypeKey;
  showBestMove?: boolean;
}

export function DualTypePlate({
  types,
  variant = "neutral",
  onClick,
  title,
  bestMove,
  showBestMove = false,
}: DualTypePlateProps) {
  const first = TYPE_MAP[types[0]];
  const second = TYPE_MAP[types[1]];
  const moveInfo = bestMove ? TYPE_MAP[bestMove] : null;

  if (variant === "solid") {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        className="inline-flex h-7 items-stretch overflow-hidden rounded-lg text-xs font-semibold leading-none whitespace-nowrap transition-transform duration-150 hover:brightness-105 active:scale-[0.97] cursor-pointer sm:h-8"
      >
        <span
          className="inline-flex items-center gap-1 px-2"
          style={{ backgroundColor: first.color, color: first.textColor }}
        >
          <TypeIcon typeKey={first.key} size={12} />
          <span>{first.label}</span>
        </span>
        <span
          className="inline-flex items-center gap-1 border-l border-black/15 px-2"
          style={{ backgroundColor: second.color, color: second.textColor }}
        >
          <TypeIcon typeKey={second.key} size={12} />
          <span>{second.label}</span>
        </span>
        {showBestMove && moveInfo && (
          <span
            className="inline-flex items-center border-l border-line bg-surface px-1.5 font-mono text-[11px] font-semibold text-ink-secondary"
            title={`最佳克制招式：${moveInfo.label}`}
          >
            {moveInfo.shortLabel}
          </span>
        )}
      </button>
    );
  }

  const surfaceClasses =
    variant === "immune"
      ? "plate-immune"
      : variant === "tinted"
        ? "plate-tinted-dual"
        : "border-line bg-control text-ink hover:border-line-strong hover:bg-hover";

  const subLabelClasses =
    variant === "immune"
      ? "text-[11px] font-normal text-[var(--plate-immune-sub)]"
      : "text-[11px] font-normal text-ink-muted";

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      style={
        variant === "tinted"
          ? ({ "--tc": first.color, "--tc2": second.color } as React.CSSProperties)
          : undefined
      }
      className={`inline-flex h-7 items-center gap-1.5 rounded-lg border pl-1 pr-2 text-xs font-semibold leading-none whitespace-nowrap transition-colors duration-150 active:scale-[0.97] cursor-pointer sm:h-8 sm:pl-1.5 sm:pr-2.5 ${surfaceClasses}`}
    >
      <span className="inline-flex items-center gap-0.5">
        <span
          className="inline-flex h-[18px] w-[18px] items-center justify-center rounded-[5px]"
          style={{ backgroundColor: first.color }}
        >
          <TypeIcon typeKey={first.key} size={11} />
        </span>
        <span
          className="inline-flex h-[18px] w-[18px] items-center justify-center rounded-[5px]"
          style={{ backgroundColor: second.color }}
        >
          <TypeIcon typeKey={second.key} size={11} />
        </span>
      </span>
      <span>
        {first.shortLabel}/{second.shortLabel}
      </span>
      {showBestMove && moveInfo && (
        <span
          className={subLabelClasses}
          title={`最佳克制招式：${moveInfo.label}`}
        >
          · {moveInfo.shortLabel}
        </span>
      )}
    </button>
  );
}
