import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// A CQiO panel showing one Clarity Scan's results, in the same panel language and
// scroll-driven build as the CQiO page's other panels: the ring draws, numbers count,
// bars grow and rows rise as the panel moves up the screen, and reverse on the way back.
// Fully built on the canvas and for reduced motion.

const CY = "#00F5FA", AQ = "#00B0C0", RED = "#F0435A"
const PANEL = "#262628", INNER = "#1A1A1C", ROW = "#232325", MUTED = "#8C8C92", TRACK = "#3A3A40"
const FONT = "Urbanist, system-ui, sans-serif"

let RM: boolean | null = null
const reduced = () => { if (RM === null) RM = typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; return RM }
const isStatic = () => { const t = RenderTarget.current(); return t === RenderTarget.canvas || t === RenderTarget.thumbnail || t === RenderTarget.export }
const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect
const TL = 1.8
const local = (p: number, d: number, dur: number) => { const x = Math.min(1, Math.max(0, (p * TL - d) / dur)); return 1 - Math.pow(1 - x, 3) }
const grow = (p: number, d = 0, dur = 0.9): React.CSSProperties => ({ transform: "scaleX(" + local(p, d, dur) + ")", transformOrigin: "left center" })
const rise = (p: number, d = 0): React.CSSProperties => { const k = local(p, d, 0.6); return { opacity: k, transform: "translateY(" + (1 - k) * 6 + "px)" } }
const pop = (p: number, d = 0): React.CSSProperties => { const k = local(p, d, 0.5); return { opacity: k, transform: "scale(" + (0.5 + 0.5 * k) + ")" } }

function useScrollP(start = 0.9, span = 0.5): [React.RefObject<HTMLDivElement>, number] {
    const ref = React.useRef<HTMLDivElement>(null)
    const still = isStatic() || reduced()
    const [p, setP] = React.useState(1)
    useIsoLayoutEffect(() => {
        if (still) return
        let raf = 0
        const update = () => {
            raf = 0
            const el = ref.current
            if (!el) return
            const r = el.getBoundingClientRect()
            const vh = window.innerHeight || 800
            setP(Math.min(1, Math.max(0, (vh * start - r.top) / (vh * span))))
        }
        const on = () => { if (!raf) raf = requestAnimationFrame(update) }
        update()
        window.addEventListener("scroll", on, { passive: true })
        window.addEventListener("resize", on)
        return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf) }
    }, [])
    return [ref, p]
}

const num = (s: string) => { const v = parseFloat(String(s).replace(/,/g, "")); return isNaN(v) ? null : v }
function Count({ p, to, d = 0, dur = 1.2 }: { p: number; to: string; d?: number; dur?: number }) {
    const v = num(to)
    if (v === null) return <>{to}</>
    const dec = (String(to).split(".")[1] || "").length
    const k = local(p, d, dur)
    const out = (v * k).toFixed(dec)
    return <>{String(to).includes(",") ? Number(out).toLocaleString("en-GB", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : out}</>
}

interface Props {
    client: string; period: string; cqi: string
    roleA: string; scoreA: number; roleB: string; scoreB: number
    gap1: string; gap1Value: string; gap2: string; gap2Value: string
    responses: string; caption: string; style?: React.CSSProperties
}

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function ScanScreen(p: Props) {
    const [ref, live] = useScrollP(0.9, 0.5)
    const R = 46, C = 2 * Math.PI * R
    const cqi = num(p.cqi) ?? 0
    const ring = local(live, 0.1, 1.2) * (cqi / 100)
    const bar = (label: string, v: number, color: string, d: number) => (
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,140px) 1fr 40px", alignItems: "center", gap: 10, ...rise(live, d) }}>
            <span style={{ fontSize: 12.5, color: "#D6D6DA" }}>{label}</span>
            <span style={{ position: "relative", height: 6, background: TRACK, borderRadius: 3, overflow: "hidden" }}>
                <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.max(0, Math.min(100, v))}%`, background: color, borderRadius: 3, ...grow(live, d + 0.1, 0.9) }} />
            </span>
            <span style={{ fontSize: 12.5, fontWeight: 600, textAlign: "right" }}><Count p={live} to={v.toFixed(1)} d={d + 0.1} dur={0.9} /></span>
        </div>
    )
    const gap = (label: string, value: string, d: number) => (
        <div style={{ flex: "1 1 200px", background: ROW, borderRadius: 8, padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, ...rise(live, d) }}>
            <span style={{ fontSize: 12, fontWeight: 600 }}>{label}</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: RED, background: "rgba(240,67,90,0.14)", borderRadius: 6, padding: "3px 8px", whiteSpace: "nowrap", ...pop(live, d + 0.3) }}>{value}</span>
        </div>
    )
    return (
        <div ref={ref} style={{ width: "100%", fontFamily: FONT, ...p.style }}>
            <div style={{ background: PANEL, borderRadius: 18, padding: 14, color: "#fff", boxSizing: "border-box" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "4px 4px 12px", gap: 12 }}>
                    <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.2 }}>{p.client}</div>
                        <div style={{ fontSize: 11, color: MUTED, marginTop: 3 }}>{p.period}</div>
                    </div>
                    <span style={{ color: MUTED, fontSize: 14, letterSpacing: 1, lineHeight: 1 }}>•••</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ background: INNER, borderRadius: 12, padding: 14, display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
                        <div style={{ position: "relative", width: 112, height: 112, flex: "none" }}>
                            <svg width="112" height="112" viewBox="0 0 112 112" aria-hidden>
                                <circle cx="56" cy="56" r={R} fill="none" stroke={TRACK} strokeWidth="8" />
                                <circle cx="56" cy="56" r={R} fill="none" stroke={CY} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${C * ring} ${C}`} transform="rotate(-90 56 56)" />
                            </svg>
                            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                                <span style={{ fontSize: 26, fontWeight: 600, lineHeight: 1 }}><Count p={live} to={p.cqi} d={0.1} dur={1.2} /></span>
                                <span style={{ fontSize: 10.5, color: MUTED, marginTop: 4 }}>Group CQi</span>
                            </div>
                        </div>
                        <div style={{ flex: "1 1 240px", minWidth: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                            <span style={{ fontSize: 11, color: MUTED, ...rise(live, 0.2) }}>CQi by role, 0–100 points</span>
                            {bar(p.roleA, p.scoreA, CY, 0.3)}
                            {bar(p.roleB, p.scoreB, AQ, 0.42)}
                        </div>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        {gap(p.gap1, p.gap1Value, 0.7)}
                        {gap(p.gap2, p.gap2Value, 0.82)}
                    </div>
                </div>
                <div style={{ background: INNER, borderRadius: 10, padding: "10px 12px", marginTop: 8, fontSize: 11, color: "#D6D6DA", ...rise(live, 1.0) }}>{p.responses}</div>
            </div>
            {p.caption ? <div style={{ fontSize: 13, color: "#6B6B70", marginTop: 12 }}>{p.caption}</div> : null}
        </div>
    )
}

ScanScreen.defaultProps = {
    client: "Baseline Clarity Scan",
    period: "July 2024",
    cqi: "85.5",
    roleA: "Executive leadership",
    scoreA: 93.3,
    roleB: "Administrative",
    scoreB: 84.5,
    gap1: "Widest gap: intrinsic motivation",
    gap1Value: "11.4 pts",
    gap2: "Creative adaptability",
    gap2Value: "10.6 pts",
    responses: "1,491 responses from 4,132 employees invited",
    caption: "The scan's results in the CQiO platform.",
}

addPropertyControls(ScanScreen, {
    client: { type: ControlType.String, title: "Title" },
    period: { type: ControlType.String, title: "Period" },
    cqi: { type: ControlType.String, title: "CQi" },
    roleA: { type: ControlType.String, title: "Role A" },
    scoreA: { type: ControlType.Number, title: "Score A", min: 0, max: 100, step: 0.1 },
    roleB: { type: ControlType.String, title: "Role B" },
    scoreB: { type: ControlType.Number, title: "Score B", min: 0, max: 100, step: 0.1 },
    gap1: { type: ControlType.String, title: "Gap 1" },
    gap1Value: { type: ControlType.String, title: "Gap 1 value" },
    gap2: { type: ControlType.String, title: "Gap 2" },
    gap2Value: { type: ControlType.String, title: "Gap 2 value" },
    responses: { type: ControlType.String, title: "Footer" },
    caption: { type: ControlType.String, title: "Caption" },
})
