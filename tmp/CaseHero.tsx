import { addPropertyControls, ControlType } from "framer"
import { useEffect, useRef, useState } from "react"

/**
 * Homepage hero background: three case studies, each with its own photo.
 * Hovering or focusing a case fades the background to its photo; otherwise
 * it rotates every few seconds (off for people who prefer reduced motion).
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */

type Img = { src?: string; srcSet?: string; alt?: string }

const AQUA = "#00F5FA"
const GRADE = "saturate(0.82) contrast(0.94) brightness(0.97)"

function useWidth(ref: React.RefObject<HTMLDivElement>) {
    const [w, setW] = useState(1440)
    useEffect(() => {
        if (!ref.current || typeof ResizeObserver === "undefined") return
        const ro = new ResizeObserver((e) => setW(e[0].contentRect.width))
        ro.observe(ref.current)
        return () => ro.disconnect()
    }, [])
    return w
}

export default function CaseHero(props) {
    const {
        autoplay = true,
        interval = 6,
        sidePadding = 80,
        bottomOffset = 40,
        imageStart = 30,
    } = props
    const cases = [1, 2, 3].map((i) => ({
        label: props[`label${i}`],
        title: props[`title${i}`],
        link: props[`link${i}`],
        image: (props[`image${i}`] || {}) as Img,
        focus: props[`focus${i}`] || "50% 50%",
    }))

    const ref = useRef<HTMLDivElement>(null)
    const width = useWidth(ref)
    const narrow = width < 810
    const [active, setActive] = useState(0)
    const [paused, setPaused] = useState(false)
    const [reduced, setReduced] = useState(false)

    useEffect(() => {
        if (typeof window === "undefined" || !window.matchMedia) return
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
        setReduced(mq.matches)
        const fn = () => setReduced(mq.matches)
        mq.addEventListener?.("change", fn)
        return () => mq.removeEventListener?.("change", fn)
    }, [])

    useEffect(() => {
        if (!autoplay || paused || reduced) return
        const t = setInterval(
            () => setActive((a) => (a + 1) % 3),
            Math.max(3, interval) * 1000
        )
        return () => clearInterval(t)
    }, [autoplay, paused, reduced, interval])

    const fade = reduced ? "none" : "opacity 0.7s cubic-bezier(0.22,1,0.36,1)"
    const mask = narrow
        ? "none"
        : "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.35) 18%, #000 42%)"

    return (
        <div
            ref={ref}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                overflow: "hidden",
                fontFamily: "Urbanist, sans-serif",
            }}
        >
            {cases.map((c, i) => (
                <div
                    key={i}
                    aria-hidden={i !== active}
                    style={{
                        position: "absolute",
                        inset: 0,
                        opacity: i === active ? 1 : 0,
                        transition: fade,
                        pointerEvents: "none",
                    }}
                >
                    {c.image.src && (
                        <img
                            src={c.image.src}
                            srcSet={c.image.srcSet}
                            sizes={narrow ? "100vw" : "70vw"}
                            alt={c.image.alt || ""}
                            loading={i === 0 ? "eager" : "lazy"}
                            style={{
                                position: "absolute",
                                top: 0,
                                bottom: 0,
                                left: narrow ? 0 : `${imageStart}%`,
                                width: narrow ? "100%" : `${100 - imageStart}%`,
                                height: "100%",
                                objectFit: "cover",
                                objectPosition: c.focus,
                                filter: GRADE,
                                WebkitMaskImage: mask,
                                maskImage: mask,
                            }}
                        />
                    )}
                </div>
            ))}

            {/* Legibility: darken behind the copy, and towards the case strip */}
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    background: narrow
                        ? "rgba(14,14,16,0.72)"
                        : width < 1200
                          ? "linear-gradient(90deg, rgba(14,14,16,0.8) 0%, rgba(14,14,16,0.7) 62%, rgba(14,14,16,0) 95%)"
                          : "linear-gradient(90deg, rgba(14,14,16,0.75) 0%, rgba(14,14,16,0.55) 38%, rgba(14,14,16,0) 62%)",
                }}
            />
            <div
                style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: narrow ? "55%" : "38%",
                    pointerEvents: "none",
                    background:
                        "linear-gradient(rgba(3,61,73,0), rgba(3,61,73,0.92))",
                }}
            />

            <nav
                aria-label="Featured case studies"
                onPointerEnter={() => setPaused(true)}
                onPointerLeave={() => setPaused(false)}
                style={{
                    position: "absolute",
                    left: narrow ? 24 : sidePadding,
                    right: narrow ? 24 : sidePadding,
                    bottom: narrow ? 32 : bottomOffset,
                    display: "grid",
                    gridTemplateColumns: narrow
                        ? "minmax(0,1fr)"
                        : "repeat(3, minmax(0,1fr))",
                    gap: narrow ? 14 : 24,
                }}
            >
                {cases.map((c, i) => (
                    <a
                        key={i}
                        href={c.link}
                        onMouseEnter={() => setActive(i)}
                        onFocus={() => {
                            setActive(i)
                            setPaused(true)
                        }}
                        onBlur={() => setPaused(false)}
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 6,
                            paddingTop: narrow ? 12 : 16,
                            borderTop: `2px solid ${
                                i === active ? AQUA : "rgba(255,255,255,0.3)"
                            }`,
                            opacity: i === active ? 1 : 0.72,
                            transition: reduced
                                ? "none"
                                : "opacity 0.3s ease, border-color 0.3s ease",
                            color: "#fff",
                            textDecoration: "none",
                        }}
                    >
                        <span
                            style={{
                                fontSize: 13,
                                lineHeight: 1.3,
                                fontWeight: 500,
                                color: "#C8C8CC",
                            }}
                        >
                            {c.label}
                        </span>
                        <span
                            style={{
                                fontSize: narrow ? 17 : 19,
                                lineHeight: 1.3,
                                fontWeight: 600,
                                letterSpacing: "-0.1px",
                            }}
                        >
                            {c.title}
                        </span>
                    </a>
                ))}
            </nav>
        </div>
    )
}

CaseHero.displayName = "Case hero"

const caseControls = (i: number, d: { label: string; title: string; link: string; focus: string }) => ({
    [`label${i}`]: { type: ControlType.String, title: `Case ${i} label`, defaultValue: d.label },
    [`title${i}`]: { type: ControlType.String, title: `Case ${i} title`, defaultValue: d.title },
    [`link${i}`]: { type: ControlType.Link, title: `Case ${i} link`, defaultValue: d.link },
    [`image${i}`]: { type: ControlType.ResponsiveImage, title: `Case ${i} image` },
    [`focus${i}`]: { type: ControlType.String, title: `Case ${i} focus`, defaultValue: d.focus },
})

addPropertyControls(CaseHero, {
    ...caseControls(1, {
        label: "Case study: brand strategy and architecture",
        title: "TECOM Group: brand OS post IPO",
        link: "/case-studies/tecom-group",
        focus: "50% 60%",
    }),
    ...caseControls(2, {
        label: "Case study: brand platform and identity",
        title: "C3 (Global Ventures): making impact count",
        link: "/case-studies/c3",
        focus: "50% 30%",
    }),
    ...caseControls(3, {
        label: "Case study: Clarity Scan and governance",
        title: "Grupo Futuro: clarity across 20+ entities",
        link: "/case-studies/grupo-futuro",
        focus: "30% 45%",
    }),
    autoplay: { type: ControlType.Boolean, title: "Autoplay", defaultValue: true },
    interval: { type: ControlType.Number, title: "Seconds", defaultValue: 6, min: 3, max: 20, step: 1 },
    sidePadding: { type: ControlType.Number, title: "Side padding", defaultValue: 80, min: 0, max: 200 },
    bottomOffset: { type: ControlType.Number, title: "Bottom", defaultValue: 40, min: 0, max: 200 },
    imageStart: { type: ControlType.Number, title: "Image start %", defaultValue: 30, min: 0, max: 60 },
})
