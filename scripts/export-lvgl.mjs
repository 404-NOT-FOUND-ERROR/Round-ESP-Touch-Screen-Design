import { readFile } from 'node:fs/promises';

export async function lvglHeader() {
  const css = await readFile(new URL('../design-system/tokens.css', import.meta.url), 'utf8');
  const tokens = new Map([...css.matchAll(/--([\w-]+):\s*([^;]+);/g)].filter(([, key, value]) =>
    !value.startsWith('var(') && !['accent', 'edge', 'glow'].includes(key)).map(([, key, value]) => [key, value.trim()]));
  const number = key => {
    const match = tokens.get(key)?.match(/^(\d+)(?:px|ms)?$/);
    if (!match) throw new Error(`LVGL export expects a numeric token: ${key}`);
    return match[1];
  };
  const color = key => {
    const match = tokens.get(key)?.match(/^#([\da-f]{6})$/i);
    if (!match) throw new Error(`LVGL export expects a hex color: ${key}`);
    return `0x${match[1].toUpperCase()}u`;
  };
  const themes = [...tokens.keys()].filter(key => key.endsWith('-accent')).map(key => key.slice(0, -7));
  return `/* Generated from design-system/tokens.css. Shared styles for LVGL 8/9. */
#ifndef ESP_ROUND_STYLES_H
#define ESP_ROUND_STYLES_H

#include <stdbool.h>
#include <stdint.h>
#include "lvgl.h"

#define ESP_ROUND_SCREEN_SIZE ${number('screen-size')}
#define ESP_ROUND_SAFE_RADIUS ${number('safe-radius')}
#define ESP_ROUND_MIN_HIT_SIZE ${number('control-size')}
#define ESP_ROUND_TITLE_Y ${number('dial-title-y')}
#define ESP_ROUND_COMPACT_TITLE_Y ${number('dial-title-compact-y')}
#define ESP_ROUND_TIME_READOUT_Y ${number('time-readout-y')}
#define ESP_ROUND_TIME_READOUT_HEIGHT ${number('time-readout-height')}
#define ESP_ROUND_TIME_READOUT_FONT_SIZE ${number('type-readout')}
#define ESP_ROUND_TIME_FIELD_WIDTH ${number('time-field-width')}
#define ESP_ROUND_TIME_COLON_WIDTH ${number('time-colon-width')}
#define ESP_ROUND_TIME_STATUS_Y ${number('time-status-y')}
#define ESP_ROUND_MODE_ROW_Y ${number('mode-row-y')}
#define ESP_ROUND_ACTION_ROW_Y ${number('action-row-y')}
#define ESP_ROUND_CONTROL_GAP ${number('space-sm')}
#define ESP_ROUND_MODE_PILL_WIDTH ${number('mode-pill-width')}
#define ESP_ROUND_MAIN_PILL_WIDTH ${number('main-pill-width')}
#define ESP_ROUND_SWITCH_WIDTH ${number('switch-width')}
#define ESP_ROUND_MEMO_LIMIT ${number('memo-limit')}
#define ESP_ROUND_TIMER_MAX_MINUTES ${number('timer-max-minutes')}
#define ESP_ROUND_RING_RADIUS ${number('time-ring-radius')}
#define ESP_ROUND_TIMER_HALF_SWEEP ${number('timer-half-angle')}
#define ESP_ROUND_TIME_DRAG_STEP ${number('time-drag-step')}
#define ESP_ROUND_PRESS_MS ${number('press-time')}
#define ESP_ROUND_STATE_MS ${number('state-time')}

typedef enum {
${themes.map(theme => `    ESP_ROUND_THEME_${theme.toUpperCase()},`).join('\n')}
    ESP_ROUND_THEME_COUNT
} esp_round_theme_t;

typedef struct {
    uint32_t accent;
    uint32_t edge;
    uint32_t glow;
} esp_round_colors_t;

static inline esp_round_colors_t esp_round_theme_colors(esp_round_theme_t theme)
{
    static const esp_round_colors_t palette[ESP_ROUND_THEME_COUNT] = {
${themes.map(theme => `        { ${color(`${theme}-accent`)}, ${color(`${theme}-edge`)}, ${color(`${theme}-glow`)} }, /* ${theme} */`).join('\n')}
    };
    return palette[theme];
}

typedef struct {
    lv_style_t surface;
    lv_style_t action;
    lv_style_t secondary;
    lv_style_t pressed;
    lv_style_t disabled;
    lv_style_t muted_text;
    lv_style_t arc_track;
    lv_style_t accent[ESP_ROUND_THEME_COUNT];
    lv_style_t arc_value[ESP_ROUND_THEME_COUNT];
} esp_round_styles_t;

/* Initialize once per UI. Keep this instance alive while any object uses it. */
static inline void esp_round_styles_init(esp_round_styles_t *styles)
{
    lv_style_init(&styles->surface);
    lv_style_set_bg_color(&styles->surface, lv_color_hex(${color('screen-bg')}));
    lv_style_set_bg_opa(&styles->surface, LV_OPA_COVER);
    lv_style_set_text_color(&styles->surface, lv_color_hex(${color('text-strong')}));
    lv_style_set_radius(&styles->surface, LV_RADIUS_CIRCLE);

    lv_style_init(&styles->action);
    lv_style_set_bg_color(&styles->action, lv_color_hex(${color('action-fill')}));
    lv_style_set_bg_opa(&styles->action, LV_OPA_COVER);
    lv_style_set_text_color(&styles->action, lv_color_hex(${color('action-ink')}));
    lv_style_set_radius(&styles->action, LV_RADIUS_CIRCLE);
    lv_style_set_pad_hor(&styles->action, ${number('space-lg')});

    lv_style_init(&styles->secondary);
    lv_style_set_bg_color(&styles->secondary, lv_color_hex(${color('action-ink')}));
    lv_style_set_bg_opa(&styles->secondary, LV_OPA_COVER);
    lv_style_set_text_color(&styles->secondary, lv_color_hex(${color('text-strong')}));
    lv_style_set_radius(&styles->secondary, LV_RADIUS_CIRCLE);
    lv_style_set_border_width(&styles->secondary, 1);
    lv_style_set_border_color(&styles->secondary, lv_color_hex(${color('text-muted')}));
    lv_style_set_border_opa(&styles->secondary, LV_OPA_20);
    lv_style_set_pad_hor(&styles->secondary, ${number('space-md')});

    lv_style_init(&styles->pressed);
    lv_style_set_opa(&styles->pressed, LV_OPA_80);
    lv_style_init(&styles->disabled);
    lv_style_set_opa(&styles->disabled, LV_OPA_40);

    lv_style_init(&styles->muted_text);
    lv_style_set_text_color(&styles->muted_text, lv_color_hex(${color('text-muted')}));
    lv_style_init(&styles->arc_track);
    lv_style_set_arc_width(&styles->arc_track, ${number('arc-width')});
    lv_style_set_arc_rounded(&styles->arc_track, true);
    lv_style_set_arc_color(&styles->arc_track, lv_color_hex(${color('ring-track')}));
    for (int theme = 0; theme < ESP_ROUND_THEME_COUNT; ++theme) {
        lv_color_t color = lv_color_hex(esp_round_theme_colors((esp_round_theme_t)theme).accent);
        lv_style_init(&styles->accent[theme]);
        lv_style_set_text_color(&styles->accent[theme], color);
        lv_style_set_border_color(&styles->accent[theme], color);
        lv_style_init(&styles->arc_value[theme]);
        lv_style_set_arc_width(&styles->arc_value[theme], ${number('arc-width')});
        lv_style_set_arc_rounded(&styles->arc_value[theme], true);
        lv_style_set_arc_color(&styles->arc_value[theme], color);
    }
}

#endif
`;
}
