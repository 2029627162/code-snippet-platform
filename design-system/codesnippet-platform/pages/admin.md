# Admin Page Overrides

> **PROJECT:** CodeSnippet Platform
> **Generated:** 2026-03-10 23:53:47
> **Page Type:** Admin Console / Data View

> ⚠️ **IMPORTANT:** Rules in this file **override** the Master file (`design-system/MASTER.md`).
> Only deviations from the Master are documented here. For all other rules, refer to the Master.

---

## Page-Specific Rules

### Layout Overrides

- **Max Width:** 1400px
- **Grid:** 12-column information grid
- **Sections:** 1. Admin hero, 2. KPI stats, 3. Announcement publish form, 4. Recent announcements, 5. Moderation snapshot

### Spacing Overrides

- **Content Density:** High, but each data block needs clear framing for答辩展示

### Typography Overrides

- **Headline Style:** Operational console tone
- **Metric Style:** Large numeric emphasis with short labels

### Color Overrides

- **Strategy:** Use cyan for neutral metrics, amber for pending moderation, red only for risky or blocked states

### Component Overrides

- **Stats Card:** Dense layout, large number, thin caption
- **Moderation List:** Compact rows with visible status chips
- **Announcement Form:** Keep textarea dominant, action button aligned to lower edge

---

## Page-Specific Components

- KPI metric cluster
- Announcement publish panel
- Moderation snapshot list

---

## Recommendations

- Effects: restrained glow, active scan markers, no excessive motion around metrics
- CTA Placement: keep refresh and jump-to-community actions in hero header
