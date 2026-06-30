# Task Timer (LWC)

A reusable Lightning Web Component that shows a live stopwatch counting up from a
"created" date/time and freezing with a total once a "completed" date/time is set.
Works on any record page via configurable field API names, with theming, layout
and clock-style options exposed in the Lightning App Builder.

## Features

- Live count-up (Days / Hours / Minutes / Seconds), auto-freezes via Lightning Data Service
- **Display Mode:** `Card` (full visual) or `Field` (inline, blends in like a record field)
- **Clock Style:** `Cards`, `Digital`, `Pill`, `Minimal`
- **Theme presets** + per-instance hex colour overrides
- **Layout:** Max Width, Height, Alignment, Density (Comfortable / Compact)
- Configurable running / completed heading text

## Configuration (App Builder properties)

| Property | Purpose |
|---|---|
| Created Field API Name | Date/Time field to count from (default `CreatedDate`) |
| Completed Field API Name | Date/Time field that stops the timer (default `CompletedDateTime`) |
| Running Text / Completed Text | Headings for each state |
| Display Mode | `Card` or `Field` |
| Clock Style | `Cards` / `Digital` / `Pill` / `Minimal` |
| Theme Preset | `Teal`, `Midnight`, `Slate`, `Light`, `Custom` |
| Accent / Completed / Background / Tile / Number / Label Colour | Optional hex overrides |
| Max Width (px) | Cap width; 0 = full region |
| Height (px) | Minimum card height; 0 = auto |
| Alignment | Left / Center / Right |
| Density | Comfortable / Compact |

## Create the unlocked package

Prerequisites: Dev Hub enabled and authorised (e.g. as alias `DevHub`).

```bash
# 1. Create the package (one-time; writes the alias + id into sfdx-project.json)
sf package create --name "Task Timer" --package-type Unlocked --path force-app --target-dev-hub DevHub

# 2. Create a version
sf package version create --package "Task Timer" --installation-key-bypass --wait 20 --target-dev-hub DevHub

# 3. (optional) Promote for release installs
sf package version promote --package "Task Timer@1.0.0-1" --target-dev-hub DevHub --no-prompt
```

## Test in a scratch org first (optional)

```bash
sf org create scratch --definition-file config/project-scratch-def.json --alias ttScratch --duration-days 7 --set-default
sf project deploy start --target-org ttScratch
sf org open --target-org ttScratch
```

## Install into a sandbox / production

```bash
sf package install --package "Task Timer@1.0.0-1" --target-org <orgAlias> --wait 10
```

After install, add **Task Timer** to a record page in the Lightning App Builder and
set the properties above.
