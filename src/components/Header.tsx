import { Monitor, Moon, Sun } from "lucide-react";
import type { ThemeMode } from "../hooks/useTheme";
import type { AppViewMode } from "../utils/effectiveness";

interface HeaderProps {
  mode: AppViewMode;
  onModeChange: (mode: AppViewMode) => void;
  themeMode: ThemeMode;
  onThemeModeChange: (mode: ThemeMode) => void;
}

const NAV_ITEMS: Array<{ id: AppViewMode; label: string }> = [
  { id: "defense", label: "防守" },
  { id: "attack", label: "攻击" },
  { id: "matrix", label: "矩阵" },
];

const THEME_OPTIONS: Array<{ id: ThemeMode; label: string; Icon: typeof Sun }> = [
  { id: "system", label: "跟随系统", Icon: Monitor },
  { id: "light", label: "浅色模式", Icon: Sun },
  { id: "dark", label: "深色模式", Icon: Moon },
];

const NEXT_THEME: Record<ThemeMode, ThemeMode> = {
  system: "light",
  light: "dark",
  dark: "system",
};

export function Header({
  mode,
  onModeChange,
  themeMode,
  onThemeModeChange,
}: HeaderProps) {
  const currentTheme =
    THEME_OPTIONS.find((opt) => opt.id === themeMode) ?? THEME_OPTIONS[0];
  const CurrentThemeIcon = currentTheme.Icon;

  return (
    <header className="z-30 h-[var(--header-h)] shrink-0 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1120px] items-center justify-between gap-3 px-[var(--shell-px)]">
        {/* Zone 1: Clean single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onModeChange("defense")}
          className="inline-flex h-full shrink-0 items-center gap-2 text-left whitespace-nowrap transition-opacity hover:opacity-75"
        >
          <img
            src="/assets/favicon.png"
            alt=""
            width={20}
            height={20}
            referrerPolicy="no-referrer"
            className="h-5 w-5 shrink-0 object-contain"
          />
          <span className="text-[14px] font-bold tracking-tight text-ink sm:text-[15px]">
            <span className="sm:hidden">属性倍率</span>
            <span className="hidden sm:inline">宝可梦属性倍率</span>
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation */}
        <nav aria-label="主导航" className="flex h-full items-center gap-5 sm:gap-7">
          {NAV_ITEMS.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onModeChange(item.id)}
                aria-current={active ? "page" : undefined}
                className={`relative inline-flex h-full shrink-0 items-center px-1 text-[14px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                  active ? "text-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2px] transition-opacity duration-150 ${
                    active ? "bg-ink opacity-100" : "bg-transparent opacity-0"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1-tap theme cycle on mobile (44px hitbox); 3-way switch on md+ */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={() => onThemeModeChange(NEXT_THEME[themeMode])}
            aria-label={`切换主题（当前：${currentTheme.label}）`}
            title={`当前：${currentTheme.label}，点击切换`}
            className="inline-flex h-full w-10 items-center justify-center rounded-xl text-ink-secondary transition-colors hover:text-ink md:hidden"
          >
            <CurrentThemeIcon className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </button>

          <div
            role="group"
            aria-label="主题切换"
            className="hidden items-center rounded-lg border border-line bg-well p-0.5 md:inline-flex"
          >
            {THEME_OPTIONS.map(({ id, label, Icon }) => {
              const active = themeMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onThemeModeChange(id)}
                  aria-pressed={active}
                  aria-label={label}
                  title={label}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors duration-150 ${
                    active ? "segment-active" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
