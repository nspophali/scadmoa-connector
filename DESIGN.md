# DESIGN.md — SCAD MOA Teaching Museum Connector

## Thesis
A contemporary museum's digital wall text. Quiet, editorial, mostly negative space, with ONE expressive move: a luminous horizonless atmosphere borrowed from the Roffiel exhibition on view — bodies, cosmos, oil paint. Spend all boldness on the background. Keep content cards crisp and calm.

## Palette
- ink: #111110
- paper: #FAFAF8
- line: #E4E3DE
- muted: #6A6A63
- Signature gradient (background only): deep indigo #1E1A47 -> violet #5B3AA6 -> ember #E0794B, drifting slowly
- accent: #5B3AA6

## Type
- Display: Fraunces (variable serif). Load from Google Fonts.
- Body: Geist Sans. Load from Google Fonts.
- Eyebrows/labels: Geist Mono, uppercase, wide tracking.

## Motion
Gallery-paced, never bouncy. One ambient signature: slow-drifting luminous gradient background with faint CSS stippling dots, like Roffiel's star/sand marks. Micro-interactions: hover lift on cards, staggered fade-up on module sections, glowing focus rings. Always respect prefers-reduced-motion.

## Layout
Three full-height "rooms" the user walks through: Step 1 choose a work, Step 2 choose a class, Step 3 the teaching module. Generous negative space. Oversized Fraunces display type. The module renders as a crisp white card floating over the luminous ground.
