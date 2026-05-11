import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"

const placeholderStyle = `input.cmd-search::placeholder { color: #474747; }`

// ─── Icons ────────────────────────────────────────────────────────────────────

const col = (active: boolean) => (active ? "#23B971" : "#8F8D8D")

const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="6.5" cy="6.5" r="5" stroke="#474747" strokeWidth="1.6" />
    <path d="M10.5 10.5L14 14" stroke="#474747" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const SettingsIcon = ({ active }: { active: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M7 2v2M7 10v2M2 7h2M10 7h2M3.5 3.5l1.4 1.4M9.1 9.1l1.4 1.4M3.5 10.5l1.4-1.4M9.1 4.9l1.4-1.4"
      stroke={col(active)} strokeWidth="1.3" strokeLinecap="round" />
    <circle cx="7" cy="7" r="2" stroke={col(active)} strokeWidth="1.3" />
  </svg>
)

const UserIcon = ({ active }: { active: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <circle cx="7" cy="5" r="2.5" stroke={col(active)} strokeWidth="1.3" />
    <path d="M2 12c0-2.76 2.24-5 5-5s5 2.24 5 5" stroke={col(active)} strokeWidth="1.3" strokeLinecap="round" />
  </svg>
)

const AppearanceIcon = ({ active }: { active: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <rect x="1.5" y="1.5" width="11" height="11" rx="2" stroke={col(active)} strokeWidth="1.3" />
    <path d="M4.5 7h5M7 4.5v5" stroke={col(active)} strokeWidth="1.3" strokeLinecap="round" />
  </svg>
)

const GridIcon = ({ active }: { active: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <rect x="1.5" y="1.5" width="4.5" height="4.5" rx="1" stroke={col(active)} strokeWidth="1.3" />
    <rect x="8"   y="1.5" width="4.5" height="4.5" rx="1" stroke={col(active)} strokeWidth="1.3" />
    <rect x="1.5" y="8"   width="4.5" height="4.5" rx="1" stroke={col(active)} strokeWidth="1.3" />
    <rect x="8"   y="8"   width="4.5" height="4.5" rx="1" stroke={col(active)} strokeWidth="1.3" />
  </svg>
)

const PlusIcon = ({ active }: { active: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M7 2v10M2 7h10" stroke={col(active)} strokeWidth="1.4" strokeLinecap="round" />
  </svg>
)

const InviteIcon = ({ active }: { active: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <circle cx="5.5" cy="4.5" r="2" stroke={col(active)} strokeWidth="1.3" />
    <path d="M1 12c0-2.21 2.015-4 4.5-4" stroke={col(active)} strokeWidth="1.3" strokeLinecap="round" />
    <path d="M10 8v4M8 10h4" stroke={col(active)} strokeWidth="1.3" strokeLinecap="round" />
  </svg>
)

// ─── Types ────────────────────────────────────────────────────────────────────

interface Command {
  id: string
  label: string
  shortcut: string[]
  icon: (active: boolean) => React.ReactNode
  action?: () => void
}

interface Group {
  name: string
  commands: Command[]
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const ALL_GROUPS: Group[] = [
  {
    name: "Settings",
    commands: [
      { id: "open-settings", label: "Open Settings",      shortcut: ["⌘", ","], icon: (a) => <SettingsIcon active={a} /> },
      { id: "account",       label: "Account & Profile",  shortcut: ["⌘", "P"], icon: (a) => <UserIcon active={a} /> },
      { id: "appearance",    label: "Appearance & Theme", shortcut: ["⌥T"],      icon: (a) => <AppearanceIcon active={a} /> },
    ],
  },
  {
    name: "Navigation",
    commands: [
      { id: "dashboard",   label: "Go to Dashboard", shortcut: ["G D"],    icon: (a) => <GridIcon active={a} /> },
      { id: "new-project", label: "New Project",     shortcut: ["⌘", "N"], icon: (a) => <PlusIcon active={a} /> },
      { id: "invite",      label: "Invite Teammate", shortcut: ["⌘I"],     icon: (a) => <InviteIcon active={a} /> },
    ],
  },
]

// ─── Tokens (exact from Paper) ────────────────────────────────────────────────

const ACTIVE_ROW_BG     = "linear-gradient(180deg, #2B2B2B 0%, #1F1F1F 100%)"
const ACTIVE_ROW_SHADOW = "#FFFFFF1C 0px 1px 0.5px inset, #FFFFFF24 0px 1px 2px inset, #00000070 0px 4px 10px -2px, #00000050 0px 1px 3px 0px"

const KBD_BG_ACTIVE     = "linear-gradient(in oklab 180deg, oklab(24.4% 0 0) 0%, oklab(21.3% 0 0) 100%)"
const KBD_BG_INACTIVE   = "linear-gradient(in oklab 180deg, oklab(23.5% 0 0) 0%, oklab(20.9% 0 0) 100%)"
const KBD_SHADOW_ACTIVE   = "#FFFFFF1A 0px 1px 0px inset, #00000080 0px 2px 4px, #FFFFFF0D 0px 0px 0px 1px"
const KBD_SHADOW_INACTIVE = "#FFFFFF14 0px 1px 0px inset, #00000073 0px 2px 4px, #FFFFFF0A 0px 0px 0px 1px"
const DIVIDER_BG = "linear-gradient(in oklab 90deg, oklab(0% 0 0 / 0%) 0%, oklab(34.4% 0 0) 50%, oklab(0% 0 0 / 0%) 100%)"

// ─── KbdBadge ─────────────────────────────────────────────────────────────────

function KbdBadge({ label, active, small = false, activeColor = "#23B971" }: { label: string; active: boolean; small?: boolean; activeColor?: string }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      height: small ? 18 : 20,
      minWidth: small ? 18 : 20,
      paddingInline: small ? 5 : 6,
      borderRadius: small ? 3 : 4,
      backgroundImage: active ? KBD_BG_ACTIVE : KBD_BG_INACTIVE,
      boxShadow: active ? KBD_SHADOW_ACTIVE : KBD_SHADOW_INACTIVE,
      fontFamily: '"Inter", system-ui, sans-serif',
      fontSize: small ? 10 : 11,
      fontWeight: 500,
      lineHeight: small ? "12px" : "14px",
      color: active ? activeColor : "#686868",
      transition: "color 160ms ease, box-shadow 160ms ease",
    }}>
      {label}
    </div>
  )
}

// ─── CommandRow ───────────────────────────────────────────────────────────────

function CommandRow({ command, active, index, onHover, onClick }: {
  command: Command
  active: boolean
  index: number
  onHover: () => void
  onClick: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.028, duration: 0.16, ease: "easeOut" }}
      style={{ flexShrink: 0 }}
    >
      <div
        onMouseEnter={onHover}
        onClick={onClick}
        style={{
          display: "flex", alignItems: "center",
          gap: 10, height: 36, paddingInline: 10,
          borderRadius: 7, cursor: "pointer",
          background: active ? ACTIVE_ROW_BG : "transparent",
          boxShadow: active ? ACTIVE_ROW_SHADOW : "none",
          transition: "box-shadow 160ms ease",
          WebkitFontSmoothing: "antialiased",
        }}
      >
        <div style={{ width: 14, height: 14, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {command.icon(active)}
        </div>

        <div style={{
          flex: 1,
          fontFamily: '"Inter", system-ui, sans-serif',
          fontSize: 14, letterSpacing: "-0.01em", lineHeight: "18px",
          color: active ? "#23B971" : "#8F8D8D",
          transition: "color 160ms ease",
        }}>
          {command.label}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
          {command.shortcut.map((key) => (
            <KbdBadge key={key} label={key} active={active} />
          ))}
        </div>
      </div>
    </motion.div>
  )
}

// ─── CommandPalette ───────────────────────────────────────────────────────────

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery]       = useState("")
  const [activeId, setActiveId] = useState<string | null>(ALL_GROUPS[0].commands[0].id)
  const [navFlash, setNavFlash] = useState<"up" | "down" | null>(null)
  const navFlashTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const reduced  = useReducedMotion()

  const flashNav = (dir: "up" | "down") => {
    setNavFlash(dir)
    if (navFlashTimer.current) clearTimeout(navFlashTimer.current)
    navFlashTimer.current = setTimeout(() => setNavFlash(null), 600)
  }

  const filteredGroups = ALL_GROUPS
    .map((g) => ({ ...g, commands: g.commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase())) }))
    .filter((g) => g.commands.length > 0)

  const flat = filteredGroups.flatMap((g) => g.commands)

  useEffect(() => {
    if (!flat.some((c) => c.id === activeId)) setActiveId(flat[0]?.id ?? null)
  }, [query])

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40)
      setQuery("")
      setActiveId(ALL_GROUPS[0].commands[0].id)
    }
  }, [open])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Escape") { onClose(); return }
    const idx = flat.findIndex((c) => c.id === activeId)
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveId(flat[(idx + 1) % flat.length]?.id ?? null); flashNav("down") }
    if (e.key === "ArrowUp")   { e.preventDefault(); setActiveId(flat[(idx - 1 + flat.length) % flat.length]?.id ?? null); flashNav("up") }
    if (e.key === "Enter")     { flat[idx]?.action?.(); onClose() }
  }, [flat, activeId, onClose])

  const spring = { type: "spring", stiffness: 440, damping: 32 } as const
  let rowIdx = 0

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="palette"
          initial={{ opacity: 0, scale: reduced ? 1 : 0.95, y: reduced ? 0 : -10 }}
          animate={{ opacity: 1, scale: 1, y: 0, transition: spring }}
          exit={{ opacity: 0, scale: reduced ? 1 : 0.96, y: reduced ? 0 : -6, transition: { duration: 0.14, ease: "easeIn" } }}
          style={{
            width: 600,
            backgroundColor: "#181818",
            borderRadius: 14,
            boxShadow: "#FFFFFF24 0px 1px 0.5px inset, #FFFFFF4D 0px 1px 2px inset, #00000040 0px 30px 60px -20px, #FFFFFF03 0px 0px 0px 1px",
            display: "flex", flexDirection: "column", gap: 16,
            paddingBlock: 8, paddingInline: 8,
            overflow: "clip",
            WebkitFontSmoothing: "antialiased",
            MozOsxFontSmoothing: "grayscale",
          }}
        >
          <style>{placeholderStyle}</style>

          {/* Search well */}
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            width: "100%", height: 40,
            backgroundColor: "#080808", borderRadius: 8,
            paddingInline: 10, boxSizing: "border-box",
            boxShadow: "#000000B3 0px 3px 8px inset, #FFFFFF47 0px 0.5px 0px",
            flexShrink: 0,
          }}>
            <SearchIcon />
            <input
              ref={inputRef}
              className="cmd-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a command or search"
              style={{
                flex: 1, background: "none", border: "none", outline: "none",
                fontFamily: '"Inter", system-ui, sans-serif',
                fontSize: 14, fontWeight: 400,
                color: "#c8c4bc", letterSpacing: "-0.01em",
                caretColor: "#ffffff",
              }}
            />
          </div>

          {/* Results */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {flat.length === 0 ? (
              <div style={{
                padding: "20px 10px", textAlign: "center",
                fontFamily: '"Inter", system-ui, sans-serif',
                fontSize: 14, color: "#474747",
              }}>
                No results for &ldquo;{query}&rdquo;
              </div>
            ) : (
              filteredGroups.map((group, gi) => (
                <div key={group.name} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {/* Group label */}
                  <div style={{
                    paddingInline: 10,
                    fontFamily: '"Inter", system-ui, sans-serif',
                    fontSize: 12, fontWeight: 500, lineHeight: 1, letterSpacing: 0,
                    color: "#565656", textTransform: "capitalize",
                  }}>
                    {group.name}
                  </div>

                  {/* Rows */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {group.commands.map((cmd) => (
                      <CommandRow
                        key={cmd.id}
                        command={cmd}
                        active={activeId === cmd.id}
                        index={rowIdx++}
                        onHover={() => setActiveId(cmd.id)}
                        onClick={() => { cmd.action?.(); onClose() }}
                      />
                    ))}
                  </div>

                  {gi < filteredGroups.length - 1 && (
                    <div style={{ height: 1, margin: "4px 0", backgroundImage: DIVIDER_BG }} />
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer divider */}
          <div style={{ height: 1, backgroundImage: DIVIDER_BG, flexShrink: 0, marginTop: -8 }} />

          {/* Footer */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, paddingInline: 10, paddingBottom: 2, marginTop: -8 }}>
            {/* Navigate — split up/down */}
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ display: "flex", gap: 3 }}>
                <KbdBadge label="↑" active={navFlash === "up"}   small activeColor="#ffffff" />
                <KbdBadge label="↓" active={navFlash === "down"} small activeColor="#ffffff" />
              </div>
              <span style={{ fontFamily: '"Inter", system-ui, sans-serif', fontSize: 11, color: "#5B5B5B", letterSpacing: "0.01em" }}>Navigate</span>
            </div>

            {[{ keys: ["↵"], label: "Select" }, { keys: ["Esc"], label: "Dismiss" }]
              .map(({ keys, label }) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  {keys.map((k) => <KbdBadge key={k} label={k} active={false} small />)}
                  <span style={{ fontFamily: '"Inter", system-ui, sans-serif', fontSize: 11, color: "#5B5B5B", letterSpacing: "0.01em" }}>
                    {label}
                  </span>
                </div>
              ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <div style={{
      minHeight: "100vh",
      backgroundImage: "linear-gradient(in oklab 180deg, oklab(23% 0 0) 0%, oklab(12.5% 0 0) 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <CommandPalette open onClose={() => {}} />
    </div>
  )
}
