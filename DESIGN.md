---
name: Retrospace
description: CodeTrack’s Practice Studio for structured DSA study and interview preparation
colors:
  ground: "#080D0A"
  panel: "#101A13"
  raised: "#142019"
  line: "#28382E"
  control: "#587664"
  ink: "#E5F5E9"
  muted: "#8FA697"
  accent: "#62F58A"
  secondary: "#35C96B"
  warning: "#FFD386"
  error: "#FFA7AA"
  rail: "#0C140F"
  feature: "#0E1C13"
  detail: "#B3C9BA"
  hover: "#1B3022"
  hover-accent: "#8BFFA7"
  selected: "#173521"
  tint-error: "#2B181A"
  line-error: "#70413E"
  tint-warning: "#242115"
  line-warning: "#695630"
  cell: "#203127"
  cell-line: "#34493B"
  level-one: "#245439"
  level-two: "#34724B"
rounded:
  panel: "12px"
  control: "8px"
  label: "5px"
  calendar-cell: "3px"
---

## Overview

**Retrospace** gives structured DSA study and interview preparation equal weight in the Practice Studio. Overview starts with an unfinished attempt or the next recommended question. A static wireframe horizon appears on authentication and the recommendation panel. The rest of the interface keeps attention on the problem, the student’s reasoning and evidence of progress.

## Colors

Dark green surfaces and fine grey-green rules separate the workspace into panels. Bright green identifies actions, progress and selected controls. Difficulty labels pair text with green, amber and rose fills. Calendar cells progress from a neutral baseline through four levels of green.

## Typography

Use Inter for reading, navigation and notes. Use JetBrains Mono for headings, labels, dates, numbers and the timer. System fallbacks include Segoe UI and Consolas. Tabular numbers keep measurements aligned.

## Layout

The sticky desktop rail collapses to labelled icons. At 900px and below, Menu opens a navigation grid. At 720px and below, stack practice and notes, keep search in Question bank and stack Overview in action order. Group secondary filters in a disclosure with an active count. Allow the annual calendar to scroll within its panel.

## Elevation & Depth

Separate panels with surface tone and one-pixel rules. Keep hover illumination local to the interactive target. Keep reading areas free of textures.

## Shapes

Use 12px corners on panels, 8px on controls and smaller radii on labels and calendar cells. Reserve circular geometry for the orbital mark, horizon sun and account initial.

## Components

- **Practice recommendation.** Show the question title, topic, difficulty, selection reason and action together. An unfinished attempt takes precedence.
- **Calendar.** Month view labels weekdays and dates. Year view groups days by week and labels months. The selected date has an outline and an exact count below the grid. Arrow keys move between dates.
- **Feedback.** Keep a visible focus indicator, native select behavior and text for status. Dropdown content has a short reveal and buttons illuminate on hover. Reduced-motion preferences suppress transitions and animation.
