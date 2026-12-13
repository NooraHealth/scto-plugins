# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

Noora Health's custom **SurveyCTO field plugins** plus the Jekyll docs site that distributes them (GitHub Pages, `just-the-docs` remote theme, served at `https://noorahealth.github.io/scto-plugins/`). There is no build system, package manager, linter, or test suite: plugins are plain HTML/CSS/vanilla JS, and the site is built by GitHub Pages from `main`.

The Exotel plugin lives in a separate repo (`NooraHealth/scto-exotel`) and is only linked from `_config.yml` / `index.md`.

## Layout

- `_config.yml` defines a Jekyll collection `plugins` (`output: true`), so every `_plugins/<name>/index.md` becomes a docs page. Each page sets its own `permalink` (e.g. `/res-signup/`) and `nav_order` in front matter. `index.md` is the home page and lists plugins by hand: add new ones there too.
- `_plugins/trying-out-plugins.md`: shared testing guide referenced by every plugin page.
- Per-plugin folders follow two layouts:
  - Older plugins (`freshdesk-ticket`, `res-signup`, `whatsapp-message`): `source/{manifest.json,script.js,style.css,template.html}`, `extras/plugin-preview.png`, `extras/test-form/*.xlsx` (sample SurveyCTO form), `index.md` docs, and the distributable `<name>.fieldplugin.zip`.
  - Newer plugins (`update_dob_plugin`, `update_edd_plugin`): the four source files sit directly in the folder alongside the zip, with no `index.md`, preview, or test form yet (so they are not on the docs site).

## The `.fieldplugin.zip` is the shipped artifact

The docs' download button links straight to the committed zip, so **editing source files changes nothing for users until the zip is rebuilt and committed**. When changing a plugin:

1. Edit the source files and bump `version` in `manifest.json`.
2. Rebuild the zip, preserving the existing internal layout of that plugin's zip (check with `unzip -l <zip>`):
   - Older plugins zip the `source/` directory: `cd _plugins/res-signup && rm res-signup.fieldplugin.zip && zip -r res-signup.fieldplugin.zip source -x '*.DS_Store'`
   - Newer plugins zip files at the root: `cd _plugins/update_dob_plugin && rm update-babydob.fieldplugin.zip && zip update-babydob.fieldplugin.zip manifest.json script.js style.css template.html`
3. The file name must end in `.fieldplugin.zip` and must keep its existing name: SurveyCTO forms reference the plugin by file name.

## Plugin runtime model (SurveyCTO field plug-in API)

Scripts run inside the SurveyCTO form engine (Android only; iOS is unsupported/untested) and rely on globals SurveyCTO injects, with no imports or bundling:

- `getPluginParameter('name')`: reads parameters set in the form's `appearance` column (`custom-<plugin>(phoneNumber=${phone}, apiUrl='...', ...)`). All config, including `apiUrl` and `apiToken`, comes in this way; nothing is hard-coded per environment.
- `fieldProperties.CURRENT_ANSWER`: the field's saved value, used to restore UI state when the form is revisited.
- `setAnswer(value)`: writes the field's value. API-calling plugins record `"Yes"` / `"No"` for success/failure; the update-DOB/EDD plugins store the submitted date.
- `setMetaData` / `getMetaData`: persist `{reason, timestamp}` JSON so that on reload, `setCurrentStatus()` can redisplay the last server response and time.
- `template.html` uses SurveyCTO placeholders `{{LABEL}}` and `{{HINT}}`.
- `manifest.json` declares `supportedFieldTypes` (all current plugins: `text`).

The common pattern in each `script.js`: read parameters, then render them into the template, then a button click builds a JSON payload and `POST`s it with `XMLHttpRequest` to `apiUrl`. On response it shows the success/danger status, calls `setAnswer`, and stores metadata. Keep code ES5-compatible in style (`var`, XHR instead of `fetch`) to match the existing plugins and the Android WebView they run in.

Each plugin's `index.md` documents its parameter table (mandatory/optional keys). Update that table when adding or renaming a `getPluginParameter` key.
