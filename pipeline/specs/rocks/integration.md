# Integration Checklist — Rocks D. Xebec (`rocks`)

- Generated JS pack: `src/characters/rocks.js`
- Updated manifest: `src/characters/index.js`
- Required script tag in `index.html` and `studio.html` (after `src/characters/index.js`):
  ```html
  <script src="src/characters/rocks.js"></script>
  ```

## Asset Honesty Summary
- Animations: `procedural`
- Move Icons: `procedural` (via `ActionIcons.render`)
- SFX: `synthesized_recipe` (Web Audio recipes via `AudioFX.playRecipe`) — NOT recorded WAV/OGG files
- Voice: `spec_only` (0 scripted lines)
