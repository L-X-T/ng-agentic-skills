### Design system

This app is built on [ng-components](https://designsystem.angular.st) (`@agentic-software/ng-components`): an npm package of standalone, signal-based components, styled with plain SCSS and CSS custom properties – no Tailwind. `design-system.json` lists what it brought into the app.

- **Library first:** build UI from its components before writing local markup and styles. Each component is its own entry point (`@agentic-software/ng-components/button`); the docs show every component with examples and its API table.
- **Tokens, not raw values:** custom SCSS takes colours, radii and layering from the library's custom properties (`--background`, `--foreground`, `--border`, `--primary`, `--radius`, …). For primary-coloured text on the page surface use `--primary-text`, not `--primary`.
- **Global styles:** `src/styles.scss` imports the library's stylesheet once. Its CSS sits in the `ngc` cascade layer, so unlayered app styles always win – never fight it with `!important` or `::ng-deep`.
- **Palette and mode:** `data-theme` on the root element picks the palette (`neutral`, `angular`, `favorite`); `NgcThemeService` switches palette and mode at runtime, `provideNgcPalette()` pins a palette.
- **Versions:** the library is pre-1.0 and tested against one `ng-primitives` minor – update the two together and read the release notes first.
