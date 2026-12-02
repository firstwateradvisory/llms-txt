"""Build llms.txt for firstwateradvisory.com.

Usage: python3 build_llms.py data.json > llms.txt

data.json is exported from the Framer project (see CLAUDE.md):
{
  "insights": [{"slug", "title", "standfirst", "date"}],   # published items only
  "cases":    [{"slug", "title", "summary"}]               # published items only
}

overrides.json holds the curated title and description for items already
listed. New items fall back to their CMS title and standfirst or summary.
"""
import json
import sys

B = "https://firstwateradvisory.com"
FEATURED_INSIGHTS = 12

HEAD = """# Firstwater Advisory

> Firstwater Advisory is a strategic board-level brand consultancy based in Dubai, founded in 2015 by Dan Dimmock FRSA. It does everything a brand consultancy does, with the strategy and governance to make it hold, measured with CQ. It works with CEOs and executive teams, including through a Fractional Chief Brand Officer service, the CQiO Clarity Intelligence platform and Truefold.

Key facts:

- Office: Dubai, United Arab Emirates (the firm's only office).
- Principal: Dan Dimmock FRSA, Principal, Chief Brand Officer and Advisor.
- CQ stands for Clarity Intelligence. CQ scores are out of 100. The CQ methodology is developed by Dan Dimmock and used under licence by Firstwater Advisory.
- CQiO is the Clarity Intelligence platform. It measures how strategy is understood across every entity, level and region.
- Essays are published under the title Clarity Intelligence, written by Dan Dimmock.

## Services
"""

SERVICES = [
    ("Fractional Chief Brand Officer", "/services/fractional-cbo", "A Fractional Chief Brand Officer joins your leadership table for a set mandate, setting brand direction and governance through change. Led by Dan Dimmock."),
    ("CQiO Clarity Intelligence platform", "/services/cqio", "Measures how strategy is understood across every entity, level and region: where it lands, where it drifts and what to do."),
    ("Truefold brand system", "/services/truefold", "Keeps an organisation's facts, voice, look and experience consistent everywhere, built from what it already has and run as a service."),
    ("Strategy and stakeholder alignment", "/services/strategy-alignment", "Builds a shared understanding of strategy so decisions hold through a listing, succession, merger or new leader."),
    ("Category positioning and brand architecture", "/services/brand-architecture", "Brand architecture and portfolio strategy for groups, family conglomerates, sovereign and institutional brands, from positioning to governance."),
    ("Brand transformation management", "/services/brand-transformation", "Brand transformation for organisations in growth, change or renewal, with brand governance held at the leadership table."),
    ("Brand leadership workshops", "/services/brand-leadership-workshops", "A data-led workshop led by Dan Dimmock that restores clarity for leadership teams at critical moments, measured first with the Clarity Intelligence score."),
]

ABOUT = [
    ("About Firstwater Advisory", "/about", "What the firm does, why, how it works and how it measures success."),
    ("Dan Dimmock FRSA", "/about/dan-dimmock", "Background, career, boards and ventures, practice, education and awards."),
    ("Book a call with Dan Dimmock", "/about/dan-dimmock/book-a-call", "Booking page for a call."),
    ("Contact", "/contact", "Contact Firstwater Advisory in Dubai. Dan Dimmock replies personally."),
    ("FAQ", "/faq", "Common questions about Firstwater Advisory, the Fractional CBO service, CQiO and Truefold."),
]

POLICIES = [
    ("Code of practice", "/code-of-practice", "Standards of conduct, independence and integrity."),
    ("AI use and ethics", "/ai-use-and-ethics", "How Firstwater Advisory uses AI responsibly in its work."),
    ("Privacy policy", "/privacy-policy", "How personal data is collected, used and protected."),
    ("Terms of use", "/terms-of-use", "Terms governing use of the website and services."),
]


def line(title, path, desc):
    return f"- [{title}]({B}{path}): {desc}"


def clean(text):
    text = " ".join((text or "").split())
    if text and text[-1] not in ".?!":
        text += "."
    return text


def main():
    data = json.load(open(sys.argv[1], encoding="utf-8"))
    ov = json.load(open("overrides.json", encoding="utf-8"))
    out = [HEAD]
    out += [line(*s) for s in SERVICES]
    out += ["", "## Methodology", "",
            line("The CQ clarity methodology", "/methodology", "CQ measures clarity across six dimensions and moves organisations through four phases: Clarify, Translate, Align and Reinforce."),
            "", "## About", ""]
    out += [line(*a) for a in ABOUT]

    out += ["", "## Case studies", "",
            line("All case studies", "/case-studies", "Brand and strategy advisory work for governments, listed companies and founders.")]
    cases = {c["slug"]: c for c in data["cases"] if c.get("slug") and c.get("title")}
    order = [s for s in ov["case_order"] if s in cases] + sorted(s for s in cases if s not in ov["case_order"])
    for s in order:
        o = ov["cases"].get(s, {})
        out.append(line(o.get("title", cases[s]["title"]), f"/case-studies/{s}", o.get("desc") or clean(cases[s].get("summary"))))

    out += ["", "## Insights", "",
            line("Clarity Intelligence essays", "/insights", "Short essays by Dan Dimmock for CEOs and executive teams on brand governance, strategic clarity and reputation in the age of AI.")]
    ins = sorted((i for i in data["insights"] if i.get("slug") and i.get("title")), key=lambda i: i["date"], reverse=True)
    rows = []
    for i in ins:
        o = ov["insights"].get(i["slug"], {})
        rows.append(line(o.get("title", i["title"]), f"/insights/{i['slug']}", o.get("desc") or clean(i.get("standfirst"))))
    out += rows[:FEATURED_INSIGHTS]
    out += ["", "## Optional", ""]
    out += rows[FEATURED_INSIGHTS:]
    out += [line(*p) for p in POLICIES]
    sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
