# Integration Checklist — KURO GALE (`kuro_gale`)

- Generated JS pack: `src/characters/kuro_gale.js`
- Updated manifest: `src/characters/index.js`
- Required `index.html` script tag (after `src/characters/index.js`):
  ```html
  <script src="src/characters/kuro_gale.js"></script>
  ```

## Asset Honesty Summary
- Animations: `procedural`
- Move Icons: `procedural` (via `CharacterParts.renderIcon`)
- SFX: `synthesized_recipe` (Web Audio recipes via `AudioFX.playRecipe`) — NOT recorded WAV/OGG files
- Voice: `spec_only` (9 scripted lines)
