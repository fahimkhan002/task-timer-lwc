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
<img width="1753" height="294" alt="image" src="https://github.com/user-attachments/assets/cb5ca390-97a5-4b66-b895-38f37b563850" />

## Create the unlocked package

Prerequisites: Dev Hub enabled and authorised (e.g. as alias `DevHub`).

> The package itself is already created — its alias/id lives in `sfdx-project.json`.
> The one-time `sf package create` step below is only needed when starting fresh.

```bash
# (one-time, already done) create the package
sf package create --name "Task Timer" --package-type Unlocked --path force-app --target-dev-hub DevHub

# create a new version each release
sf package version create --package "Task Timer" --installation-key-bypass --wait 20 --target-dev-hub DevHub

# (optional) promote for production / release installs
sf package version promote --package "Task Timer@0.1.0-1" --target-dev-hub DevHub --no-prompt
```

## Test in a scratch org first (optional)

```bash
sf org create scratch --definition-file config/project-scratch-def.json --alias ttScratch --duration-days 7 --set-default
sf project deploy start --target-org ttScratch
sf org open --target-org ttScratch
```

## Install into a sandbox / production

Current version: **0.1.0-1** — Subscriber Package Version Id `04tNS000000TKcrYAG`

```bash
# by version alias
sf package install --package "Task Timer@0.1.0-1" --target-org <orgAlias> --wait 10

# or directly by the 04t id
sf package install --package 04tNS000000TKcrYAG --target-org <orgAlias> --wait 10
```

Or via browser:
`https://login.salesforce.com/packaging/installPackage.apexp?p0=04tNS000000TKcrYAG`

After install, add **Task Timer** to a record page in the Lightning App Builder and
set the properties above.
