import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

// A CQiO platform screen showing one client's Clarity Scan results, in the
// same dark-panel language as the CQiO page's "From signal to action" cards.
// Every figure is a prop, so the copy can be checked against the case study.

interface Props {
    client: string
    period: string
    cqi: string
    roleA: string
    scoreA: number
    roleB: string
    scoreB: number
    gap1: string
    gap1Value: string
    gap2: string
    gap2Value: string
    responses: string
    caption: string
    style?: React.CSSProperties
}

const AQUA = "#00F5FA"

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function ScanScreen(p: Props) {
    const ff = "Urbanist, sans-serif"
    const bar = (label: string, v: number, strong: boolean) => (
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,150px) 1fr 44px", alignItems: "center", gap: 12, margin: "10px 0" }}>
            <span style={{ color: "#C9D6D9", fontSize: 14 }}>{label}</span>
            <div style={{ height: 8, borderRadius: 6, background: "#2A3236", position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", inset: 0, width: `${Math.max(0, Math.min(100, v))}%`, background: strong ? AQUA : "#3F8A8F", borderRadius: 6 }} />
            </div>
            <span style={{ color: "#FFFFFF", fontSize: 14, fontWeight: 600, textAlign: "right" }}>{v.toFixed(1)}</span>
        </div>
    )
    const chip = (label: string, value: string) => (
        <div style={{ flex: "1 1 200px", background: "#1D2327", borderRadius: 8, padding: "10px 12px", display: "flex", justifyContent: "space-between", gap: 10, fontSize: 13 }}>
            <span style={{ color: "#C9D6D9" }}>{label}</span>
            <span style={{ color: "#FF8A8A", fontWeight: 600, whiteSpace: "nowrap" }}>{value}</span>
        </div>
    )
    return (
        <div style={{ width: "100%", fontFamily: ff, ...p.style }}>
            <div style={{ background: "#0E0E10", borderRadius: 16, padding: 12 }}>
                <div style={{ display: "flex", gap: 6, padding: "2px 4px 10px" }}>
                    {[0, 1, 2].map((i) => (<span key={i} style={{ width: 8, height: 8, borderRadius: 4, background: "#2A3236" }} />))}
                </div>
                <div style={{ background: "#15191C", borderRadius: 10, padding: "20px 22px", color: "#E8F0F2" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 16, fontWeight: 600, color: "#FFFFFF" }}>{p.client}</span>
                        <span style={{ fontSize: 12, color: "#8AA1A7" }}>{p.period}</span>
                    </div>
                    <div style={{ display: "flex", gap: 24, alignItems: "center", marginTop: 18, flexWrap: "wrap" }}>
                        <div style={{ width: 120, height: 120, borderRadius: "50%", border: `9px solid ${AQUA}`, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
                            <div style={{ textAlign: "center" }}>
                                <div style={{ fontSize: 30, fontWeight: 600, color: "#FFFFFF", lineHeight: 1 }}>{p.cqi}</div>
                                <div style={{ fontSize: 11, color: "#8AA1A7", marginTop: 4 }}>Group CQi</div>
                            </div>
                        </div>
                        <div style={{ flex: "1 1 260px", minWidth: 0 }}>
                            <div style={{ fontSize: 12, color: "#8AA1A7", marginBottom: 2 }}>CQi by role, 0–100</div>
                            {bar(p.roleA, p.scoreA, true)}
                            {bar(p.roleB, p.scoreB, false)}
                        </div>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 }}>
                        {chip(p.gap1, p.gap1Value)}
                        {chip(p.gap2, p.gap2Value)}
                    </div>
                    <div style={{ marginTop: 14, fontSize: 12, color: "#8AA1A7" }}>{p.responses}</div>
                </div>
            </div>
            {p.caption ? <div style={{ fontSize: 13, color: "#6B6B70", marginTop: 12 }}>{p.caption}</div> : null}
        </div>
    )
}

ScanScreen.defaultProps = {
    client: "Grupo Futuro · CQiO Clarity Scan",
    period: "July 2024 baseline",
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
