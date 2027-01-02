/*
 * One call to rebuild, save and export an asset from its recipe. Runs INSIDE Blockbench, through the MCP tool risky_eval:
 *
 *   window.__fs = require('fs'); window.ASSET_DIR = '<repo>/library/champions/<id>';
 *   (0, eval)(__fs.readFileSync('<repo>/tools/blockbench/build.js', 'utf8'));
 *
 * recipe/model.js is required; recipe/rig.js + recipe/anims.js are optional (props have none).
 * window.BUILD_REPORT has the counts straight away. window.BUILD_DONE turns from false to the raw GLB size when the files are
 * on disk, or to 'ERR ...'. Wait for that before building another asset (a build that starts too early is refused). WARNING: this replaces <id>.bbmodel, so hand edits must first be moved into the recipe.
 */
(function () {
  try { build(); } catch (e) { if (!/still saving/.test(e.message)) window.BUILD_DONE = 'ERR ' + e.stack; throw e; }
  function build() {
  const dir = window.ASSET_DIR.replace(/[\\/]+$/, ''), id = dir.split(/[\\/]/).pop().replace(/^_/, ''), fs = window.__fs;
  const run = p => (0, eval)(fs.readFileSync(p, 'utf8')), has = f => fs.existsSync(dir + '/recipe/' + f);
  const tools = dir + '/../../../tools/blockbench/';
  // saving is async and shares one toolkit: a second build started too early would write into the first one's files
  if (window.BUILD_DONE === false && Date.now() - (window.BUILD_START || 0) < 60000) throw new Error('The previous build is still saving. Wait until BUILD_DONE is a number, then try again.');
  window.BUILD_START = Date.now(); window.BUILD_DONE = false; window.BUILD_REPORT = null; window.MODEL_BUILD = null;
  run(tools + 'forge.js'); run(tools + 'hero.js'); run(dir + '/recipe/model.js');
  if (Forge.name !== id) throw new Error('recipe/model.js calls F.begin("' + Forge.name + '"), expected "' + id + '"');
  let baked = [];
  if (has('anims.js')) {
    run(tools + 'forge-motion.js'); if (has('rig.js')) run(dir + '/recipe/rig.js'); else Forge.rig({});
    run(dir + '/recipe/anims.js'); Modes.options.edit.select(); baked = Object.values(Forge.clips).map(c => Forge.bake(c));
  }
  Animator.showDefaultPose(); Modes.options.edit.select();
  window.BUILD_REPORT = { id, model: window.MODEL_BUILD, baked };
  // textures decode asynchronously: nothing may be saved before they are really there
  Forge.whenTexturesReady().then(() => {
    Forge.saveProject(dir, id);
    if (!fs.existsSync(dir + '/textures')) fs.mkdirSync(dir + '/textures');
    Forge.exportTextures(dir + '/textures');
    return Forge.exportGLB(dir + '/' + id + '.raw.glb');
  }).then(n => { window.BUILD_DONE = n; Modes.options.edit.select(); }, e => { window.BUILD_DONE = 'ERR ' + e.stack; });
  }
})();
