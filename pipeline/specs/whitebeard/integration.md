# Integration Checklist — Whitebeard (`whitebeard`)

- Generated JS pack: `src/characters/whitebeard.js`
- Updated manifest: `src/characters/index.js`
- Required `index.html` script tag (after `src/characters/index.js`):
  ```html
  <script src="src/characters/whitebeard.js"></script>
  ```

## Asset Honesty Summary
- Animations: `procedural`
- Move Icons: `procedural` (via `CharacterParts.renderIcon`)
- SFX: `synthesized_recipe` (Web Audio recipes via `AudioFX.playRecipe`) — NOT recorded WAV/OGG files
- Voice: `spec_only` (1 scripted lines)
