# PayGuard Fintech Design Skill

> High-trust, B2B fintech UI/UX design skill and engineering system for PayGuard and modern financial dashboard platforms.

## Overview
This skill provides complete visual architecture, design tokens, color guidelines, component patterns, and validation rules for crafting premium B2B fintech interfaces. Designed specifically for financial platforms demanding institutional trust, high-density transaction tables, Maker-Checker authorization queues, multi-tenant dealer operations, and immutable audit logs.

## Design Identity & Palette
- **Primary Surface (60%):** `#FAF8F5` (Warm Cream Paper) & `#FFFFFF` (Card Panels)
- **Structure & Typography (30%):** `#0C1118` (Deep Ink Navy) & `#172430`
- **Interactive & Accent (10%):** `#163F35..#2F6B58` (Forest Emerald) & `#B8613A..#9A4D2C` (Warm Copper Gold)
- **Typography:** Serif display headings (`Newsreader`) paired with clean modern body (`Public Sans`) and tabular numbers.

## Features & Component Guidelines
- **Collapsible Responsive Navigation:** Icon-rail collapsed mode (w-20) and full drawer mode (w-72) with keyboard accessibility.
- **Financial Status Indicators:** Comprehensive badge variants (`SUCCESS`, `PENDING_APPROVAL`, `RISK_REJECTED`, `REJECTED`, `FAILED`).
- **Maker-Checker Workflows:** Dual-authorization visual cards with pending queues, approval triggers, and audit trails.
- **Live Metric Counters:** Smooth count-up micro-interactions for financial balances and volumes.
- **Immutable Audit Trail:** SHA-256 hash-chain display with digital receipt generators.

## Installation & Usage

### 1. Antigravity / Claude Code / Agent Environment
Place the `payguard-fintech-design` directory into your agent skills path:
```bash
# For Antigravity / Agent Skills:
cp -r payguard-fintech-design ~/.agents/skills/
```

### 2. Activating the Skill
When requesting frontend work or design revisions, invoke the skill:
```text
"Apply the payguard-fintech-design skill to design the dealer settlement screen."
```

## Structure
```
payguard-fintech-design/
├── SKILL.md       # Core skill definition, token system & rules
└── README.md      # Repository documentation
```

## License
MIT License
