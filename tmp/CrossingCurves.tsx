import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// Perception to reality: two curves start at the top and bottom, cross where leadership decides,
// and finish at the opposite edges. With "Build with scroll" on, the curves draw left to right and
// the labels appear as the section moves up the screen, and un-build on the way back.
// Static in the editor and for reduced motion. Switches to a taller layout on narrow screens.

interface Props {
    perceptionColor: string
    realityColor: string
    textColor: string
    labelColor: string
    first: string
    middle: string
    last: string
    scrollBuild: boolean
    fontFamily: string
    style?: React.CSSProperties
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const seg = (k: number, a: number, b: number) => clamp((k - a) / (b - a))

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function CrossingCurves(props: Props) {
    const { perceptionColor, realityColor, textColor, labelColor, first, middle, last, scrollBuild, fontFamily, style } = props
    const wrap = useRef<HTMLDivElement | null>(null)
    const still =
        typeof window === "undefined" ||
        RenderTarget.current() === RenderTarget.canvas ||
        RenderTarget.current() === RenderTarget.thumbnail ||
        (!!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    const [prog, setProg] = useState(1)
    const [narrow, setNarrow] = useState(false)

    useEffect(() => {
        const el = wrap.current
        if (!el || typeof ResizeObserver === "undefined") return
        const ro = new ResizeObserver(() => setNarrow(el.clientWidth < 560))
        ro.observe(el)
        setNarrow(el.clientWidth < 560)
        return () => ro.disconnect()
    }, [])

    useEffect(() => {
        if (still || !scrollBuild) { setProg(1); return }
        const el = wrap.current
        if (!el) return
        let raf = 0
        const update = () => {
            raf = 0
            const r = el.getBoundingClientRect(), vh = window.innerHeight || 800
            const k = clamp((vh * 0.9 - r.top) / (vh * 0.6))
            setProg((o) => (Math.abs(o - k) > 0.004 || k === 0 || k === 1 ? k : o))
        }
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
        update()
        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("resize", onScroll)
        return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf) }
    }, [still, scrollBuild])

    const k = prog
    const draw = seg(k, 0, 0.75)
    const aStart = seg(k, 0, 0.08)
    const aFirst = seg(k, 0.18, 0.32)
    const aMid = seg(k, 0.36, 0.5)
    const aLast = seg(k, 0.6, 0.74)
    const aEnd = seg(k, 0.72, 0.85)

    // Two layouts: wide (1000 x 350) and narrow (400 x 430)
    const L = narrow
        ? { w: 400, h: 430, x0: 20, x1: 380, yt: 60, yb: 370, c1: 150, c2: 250, fs: 16, fsMid: 15,
            firstX: 82, firstLines: splitTwo(first), lastX: 318, lastLines: splitTwo(last), midY: 110, endTopY: 40, endBotY: 404 }
        : { w: 1000, h: 350, x0: 40, x1: 960, yt: 60, yb: 300, c1: 380, c2: 620, fs: 20, fsMid: 20,
            firstX: 190, firstLines: [first], lastX: 810, lastLines: [last], midY: 98, endTopY: 46, endBotY: 332 }
    const cx = (L.x0 + L.x1) / 2, cy = (L.yt + L.yb) / 2
    const per = `M${L.x0} ${L.yt} C${L.c1} ${L.yt} ${L.c2} ${L.yb} ${L.x1} ${L.yb}`
    const rea = `M${L.x0} ${L.yb} C${L.c1} ${L.yb} ${L.c2} ${L.yt} ${L.x1} ${L.yt}`
    const ff = fontFamily || "Urbanist, sans-serif"
    const lh = L.fs * 1.2
    const block = (lines: string[], x: number, a: number) => (
        <text x={x} y={cy + 7 - ((lines.length - 1) * lh) / 2} fill={labelColor} fontSize={L.fs} textAnchor="middle" fontFamily={ff} opacity={a}>
            {lines.map((t, i) => (<tspan key={i} x={x} dy={i === 0 ? 0 : lh}>{t}</tspan>))}
        </text>
    )

    return (
        <div ref={wrap} style={{ width: "100%", ...style }}>
            <svg viewBox={`0 0 ${L.w} ${L.h}`} width="100%" style={{ display: "block", overflow: "visible" }} role="img" aria-label={`Perception and reality curves cross. ${first}. ${middle}. ${last}.`}>
                <path d={per} pathLength={1} stroke={perceptionColor} strokeWidth={3} fill="none" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - draw} />
                <path d={rea} pathLength={1} stroke={realityColor} strokeWidth={3} fill="none" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - draw} />
                <g opacity={aStart}>
                    <circle cx={L.x0} cy={L.yt} r={6} fill={perceptionColor} />
                    <text x={L.x0 + 16} y={L.endTopY} fill={textColor} fontSize={L.fs} fontFamily={ff}>Perception</text>
                    <circle cx={L.x0} cy={L.yb} r={6} fill={realityColor} />
                    <text x={L.x0 + 16} y={L.endBotY} fill={realityColor} fontSize={L.fs} fontFamily={ff}>Reality</text>
                </g>
                {block(L.firstLines, L.firstX, aFirst)}
                <g opacity={aMid}>
                    <text x={cx} y={L.midY} fill={labelColor} fontSize={L.fsMid} textAnchor="middle" fontFamily={ff}>{middle}</text>
                    <line x1={cx} y1={L.midY + 14} x2={cx} y2={cy - 12} stroke={realityColor} strokeWidth={1} strokeDasharray="2 4" opacity={0.7} />
                    <circle cx={cx} cy={cy} r={8} fill={realityColor} />
                </g>
                {block(L.lastLines, L.lastX, aLast)}
                <g opacity={aEnd}>
                    <circle cx={L.x1} cy={L.yt} r={6} fill={realityColor} />
                    <text x={L.x1 - 16} y={L.endTopY} fill={realityColor} fontSize={L.fs} textAnchor="end" fontFamily={ff}>Reality</text>
                    <circle cx={L.x1} cy={L.yb} r={6} fill={perceptionColor} />
                    <text x={L.x1 - 16} y={L.endBotY} fill={textColor} fontSize={L.fs} textAnchor="end" fontFamily={ff}>Perception</text>
                </g>
            </svg>
        </div>
    )
}

function splitTwo(s: string): string[] {
    const w = (s || "").split(" ")
    if (w.length < 2) return [s]
    const half = Math.ceil(w.length / 2)
    return [w.slice(0, half).join(" "), w.slice(half).join(" ")]
}

CrossingCurves.defaultProps = {
    perceptionColor: "#8AA1A7",
    realityColor: "#00F5FA",
    textColor: "#C9D6D9",
    labelColor: "#FFFFFF",
    first: "What people understand",
    middle: "How leadership decides",
    last: "Where value is created",
    scrollBuild: true,
    fontFamily: "Urbanist, sans-serif",
}

addPropertyControls(CrossingCurves, {
    first: { type: ControlType.String, title: "First gap", defaultValue: "What people understand" },
    middle: { type: ControlType.String, title: "Crossing", defaultValue: "How leadership decides" },
    last: { type: ControlType.String, title: "Last gap", defaultValue: "Where value is created" },
    scrollBuild: { type: ControlType.Boolean, title: "Build with scroll", defaultValue: true },
    perceptionColor: { type: ControlType.Color, title: "Perception", defaultValue: "#8AA1A7" },
    realityColor: { type: ControlType.Color, title: "Reality", defaultValue: "#00F5FA" },
    textColor: { type: ControlType.Color, title: "End labels", defaultValue: "#C9D6D9" },
    labelColor: { type: ControlType.Color, title: "Gap labels", defaultValue: "#FFFFFF" },
    fontFamily: { type: ControlType.String, title: "Font", defaultValue: "Urbanist, sans-serif" },
})
