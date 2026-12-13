import { addPropertyControls, ControlType } from "framer"
import { useEffect, useRef, useState } from "react"

/**
 * Mind the Gap, drawn as a 3D book. It tilts towards the pointer anywhere
 * over its section, and the gap in the cover's cyan line closes as it
 * scrolls into view. Still for visitors who prefer reduced motion.
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */

const W = 360
const H = 512
const D = 38
const REST = { rx: 4, ry: 26, gx: 30, gy: 20, on: false }

export default function MindTheGapBook(props) {
    const { maxWidth = 360, strength = 1, loop = false } = props
    const ref = useRef<HTMLDivElement>(null)
    const [size, setSize] = useState(maxWidth)
    const [t, setT] = useState(REST)
    const [closed, setClosed] = useState(false)
    const [reduced, setReduced] = useState(false)

    useEffect(() => {
        if (typeof window === "undefined" || !window.matchMedia) return
        setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    }, [])

    // Fit to the space available
    useEffect(() => {
        const el = ref.current
        if (!el || typeof ResizeObserver === "undefined") return
        const ro = new ResizeObserver((e) =>
            setSize(Math.min(maxWidth, e[0].contentRect.width - 40))
        )
        ro.observe(el)
        return () => ro.disconnect()
    }, [maxWidth])

    // Close the gap when the book comes into view
    useEffect(() => {
        const el = ref.current
        if (!el) return
        if (reduced) {
            setClosed(true)
            return
        }
        let timer: any
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) {
                    timer = setTimeout(() => setClosed(true), 500)
                    if (!loop) io.disconnect()
                } else if (loop) setClosed(false)
            },
            { threshold: 0.4 }
        )
        io.observe(el)
        return () => {
            io.disconnect()
            clearTimeout(timer)
        }
    }, [reduced, loop])

    // Tilt towards the pointer anywhere over the surrounding section
    useEffect(() => {
        const el = ref.current
        if (!el || reduced) return
        let host: HTMLElement = el
        for (let i = 0; i < 8 && host.parentElement; i++) {
            host = host.parentElement
            if (host.offsetWidth >= el.offsetWidth * 1.8) break
        }
        const move = (e: PointerEvent) => {
            if (e.pointerType === "touch") return
            const r = host.getBoundingClientRect()
            const px = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5))
            const py = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5))
            setT({
                ry: 26 + px * 44 * strength,
                rx: 4 - py * 22 * strength,
                gx: 50 + px * 90,
                gy: 40 + py * 90,
                on: true,
            })
        }
        const leave = () => setT(REST)
        host.addEventListener("pointermove", move)
        host.addEventListener("pointerleave", leave)
        return () => {
            host.removeEventListener("pointermove", move)
            host.removeEventListener("pointerleave", leave)
        }
    }, [reduced, strength])

    const k = Math.max(0.4, size / W)
    const ease = t.on
        ? "transform 0.12s ease-out, background 0.12s ease-out"
        : "transform 0.7s cubic-bezier(0.22,1,0.36,1), background 0.7s ease"

    return (
        <div
            ref={ref}
            style={{
                width: "100%",
                height: H * k + 70 * k,
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <div
                style={{
                    width: W,
                    height: H + 70,
                    transform: `scale(${k})`,
                    transformOrigin: "center center",
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    perspective: 1600,
                    flexShrink: 0,
                }}
            >
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        left: "50%",
                        bottom: 6,
                        width: W,
                        height: 40,
                        marginLeft: -W / 2 + 8,
                        borderRadius: "50%",
                        background:
                            "radial-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0) 70%)",
                        transform: `translateX(${(t.ry - 26) * -2}px) scaleX(${t.on ? 1.08 : 1})`,
                        transition: ease,
                    }}
                />
                <div
                    role="img"
                    aria-label="Mind the Gap: identity, perception, and the space in between. Book cover."
                    style={{
                        position: "relative",
                        width: W,
                        height: H,
                        marginLeft: 16,
                        transformStyle: "preserve-3d",
                        transform: `rotateX(${t.rx}deg) rotateY(${t.ry}deg) scale(${t.on ? 1.04 : 1})`,
                        transition: ease,
                        color: "#fff",
                        fontFamily: "Urbanist, sans-serif",
                    }}
                >
                    {/* Spine */}
                    <div
                        style={{
                            position: "absolute",
                            left: 0,
                            top: 0,
                            width: D,
                            height: H,
                            transformOrigin: "0 50%",
                            transform: "rotateY(90deg)",
                            background: "linear-gradient(#0f2f37, #0B0B0D)",
                            borderRadius: "2px 0 0 2px",
                        }}
                    >
                        <div
                            style={{
                                position: "absolute",
                                left: 0,
                                right: 0,
                                top: 40,
                                textAlign: "center",
                                writingMode: "vertical-rl",
                                fontSize: 13,
                                fontWeight: 600,
                                letterSpacing: 1,
                                color: "#E6E6E6",
                            }}
                        >
                            MIND THE GAP
                        </div>
                    </div>
                    {/* Front cover */}
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            borderRadius: "2px 6px 6px 2px",
                            overflow: "hidden",
                            background:
                                "linear-gradient(#1C4B56 0%, #123640 40%, #0E0E10 100%)",
                            boxShadow: "0 30px 60px rgba(0,0,0,0.45)",
                        }}
                    >
                        <div
                            style={{
                                position: "absolute",
                                inset: 0,
                                background:
                                    "repeating-linear-gradient(135deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 12px)",
                            }}
                        />
                        <div
                            style={{
                                position: "absolute",
                                inset: 0,
                                pointerEvents: "none",
                                background: `radial-gradient(circle at ${t.gx}% ${t.gy}%, rgba(255,255,255,${t.on ? 0.16 : 0.06}), rgba(255,255,255,0) 55%)`,
                                transition: ease,
                            }}
                        />
                        <div
                            style={{
                                position: "absolute",
                                left: 0,
                                top: 0,
                                bottom: 0,
                                width: 14,
                                background:
                                    "linear-gradient(90deg, rgba(0,0,0,0.35), rgba(255,255,255,0.06) 60%, rgba(0,0,0,0))",
                            }}
                        />
                        <div style={{ position: "absolute", left: 40, right: 30, top: 150 }}>
                            <p
                                style={{
                                    margin: 0,
                                    fontSize: 62,
                                    lineHeight: 0.98,
                                    fontWeight: 600,
                                    letterSpacing: -1.6,
                                }}
                            >
                                Mind
                                <br />
                                the Gap:
                            </p>
                            <div style={{ position: "relative", height: 6, marginTop: 30 }}>
                                <div
                                    style={{
                                        position: "absolute",
                                        left: 0,
                                        top: 0,
                                        width: 166,
                                        height: 6,
                                        background: "#00F5FA",
                                    }}
                                />
                                <div
                                    style={{
                                        position: "absolute",
                                        left: 224,
                                        top: 0,
                                        width: 60,
                                        height: 6,
                                        background: "#00F5FA",
                                        transform: `translateX(${closed ? -58 : 0}px)`,
                                        transition: reduced
                                            ? "none"
                                            : "transform 1.4s cubic-bezier(0.65,0,0.35,1)",
                                    }}
                                />
                            </div>
                            <p
                                style={{
                                    margin: "34px 0 0",
                                    fontFamily: "'Playfair Display', serif",
                                    fontSize: 15,
                                    lineHeight: 1.45,
                                    color: "#D1D1D1",
                                }}
                            >
                                Identity, perception, and the space in between.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

MindTheGapBook.displayName = "Mind the Gap book"

addPropertyControls(MindTheGapBook, {
    maxWidth: { type: ControlType.Number, title: "Max width", defaultValue: 360, min: 160, max: 480 },
    strength: { type: ControlType.Number, title: "Tilt", defaultValue: 1, min: 0, max: 2, step: 0.1 },
    loop: { type: ControlType.Boolean, title: "Repeat gap", defaultValue: false },
})
