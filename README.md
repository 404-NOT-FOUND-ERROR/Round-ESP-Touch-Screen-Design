# Round ESP Touch Screen Design

**English** · [简体中文](README.zh-CN.md)

A design system and interactive prototype for a **360 × 360 round ESP touch display**. The desk pet brings five tools to the same screen, with code-generated gradients, generous touch targets, and swipe navigation around a compact circular layout.

[Get the offline demo](demo/round-esp-touch-screen.html) · [Design system](DESIGN.md) · [Tool specifications](TOOLS.md)

![English gallery showing five round touch screens: Memo, Focus Timer, Alarm, Woodfish, and Shell Studio](docs/screenshots/gallery.png)

## Try it offline

Open the [demo file](demo/round-esp-touch-screen.html) on GitHub, choose **Download raw file**, and open the saved HTML in your browser. Select **English** or **中文** in the top-right corner. The gallery includes all five tools, ten selectable color themes, and the design specifications.

Select the arrow beside a tool to open its full-size view. Swipe left or right on the circle to switch tools. With the circle focused, the left and right arrow keys do the same.

## Five tools on one circular display

| Memo | Focus Timer | Alarm |
| --- | --- | --- |
| <img src="docs/screenshots/memo.png" width="240" alt="Memo with a violet scrollbar and six open items"> | <img src="docs/screenshots/focus-timer.png" width="240" alt="Running focus timer with blue progress arcs on both sides"> | <img src="docs/screenshots/alarm.png" width="240" alt="Daily alarm at 07:30 with two alarm markers on the rim"> |
| Scroll through eight sample memos. Open items appear first. Tap a row to mark it complete or reopen it. | Switch between Focus and Break. While idle, drag the rim or swipe vertically over the digits to set 1–60 minutes. The blue arcs shrink symmetrically as the timer runs. | Tap either rim marker to select an alarm. Drag the rim or swipe vertically over the hour or minute digits to set its time. Switch between Daily and Once. |

| Woodfish | Shell Studio | Shell identification |
| --- | --- | --- |
| <img src="docs/screenshots/woodfish.png" width="240" alt="Gold woodfish with a count of eight taps"> | <img src="docs/screenshots/shell-studio.png" width="240" alt="Registered Cloud Pilot shell with a teal silhouette and greeting"> | <img src="docs/screenshots/shell-identification.png" width="240" alt="Shell identification with simulated X, Y, and Z readings and 98 percent confidence"> |
| Tap the woodfish to count each strike. | Try a new shell, simulate naming it by voice, and see its silhouette and greeting. | Watch simulated X, Y, and Z magnetic readings and identification confidence. Open Records to compare the current and previous shells at registration. |

## Design and firmware handoff

- [DESIGN.md](DESIGN.md) defines the shared system, including color, type, circular safe area, touch targets, control states, and motion.
- [TOOLS.md](TOOLS.md) describes each tool’s gestures, states, prototype defaults, and settings to tune on the device.
- [Design tokens](design-system/tokens.css) supply the shared web styles. The build also exports `dist/esp_round_styles.h` for LVGL integration.

The original specifications are in Chinese. The browser demo uses sample data for shell identification and voice registration.

## Run from source

With Node.js installed, run:

```sh
npm run dev
```

Open [the English gallery](http://127.0.0.1:4318/?lang=en). The web prototype has no runtime package dependencies.

```sh
npm run check   # Validate the source and design tokens
npm run build   # Export the offline HTML, specifications, and LVGL header to dist/
```

Released under the [MIT License](LICENSE).
