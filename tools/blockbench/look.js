/*
 * LOOK - preview helpers that live in the Blockbench window. Load once per Blockbench session through risky_eval:
 *
 *   window.__fs = require('fs'); window.REPO = '<repo>/'; (0, eval)(__fs.readFileSync(REPO + 'tools/blockbench/look.js', 'utf8'));
 *
 * All pictures go to .shots/ (ignored by Git).
 *   PREVIEW(id, { views, cols, size, target, dist })            builds recipe/model.js        -> .shots/<id>-m.jpg
 *   POSE(id, [[clip, t, [views]], ...], { ... })                single poses, after PREVIEW   -> .shots/<id>-p.jpg
 *   CLIP(id, suffix, clip, [times], [views], { ... })           baked clip with cloth         -> .shots/<id>-<suffix>.jpg
 *   BUILDW(id)                                                  full build, resolves when the files are on disk
 * A view is a name (front, back, left, right, q1, q2, b1, b2) or { view: [az, el], target, dist }.
 */
(function () {
  const fs = window.__fs, repo = window.REPO.replace(/[\\/]*$/, '/'), out = repo + '.shots/', run = p => (0, eval)(fs.readFileSync(p, 'utf8')), dirOf = id => repo + 'library/champions/' + id;
  if (!fs.existsSync(out)) fs.mkdirSync(out);
  window.PREVIEW = (id, o) => {
    run(repo + 'tools/blockbench/forge.js'); run(repo + 'tools/blockbench/hero.js'); run(dirOf(id) + '/recipe/model.js'); const r = window.MODEL_BUILD;
    Forge.sheet(Object.assign({ file: out + id + '-m.jpg', views: ['front', 'q1', 'right', 'back', 'q2', 'b1'], cols: 3, size: [560, 620], target: [0, 21, 0], dist: 135 }, o || {})); return r;
  };
  window.POSE = (id, list, o) => {
    const p = ModelProject.all.find(p => p.name === id); if (p && Project !== p) p.select();
    run(repo + 'tools/blockbench/forge-motion.js'); run(dirOf(id) + '/recipe/rig.js'); run(dirOf(id) + '/recipe/anims.js'); Modes.options.edit.select();
    const views = []; list.forEach(([clip, t, vs]) => vs.forEach(v => views.push(Object.assign(v && v.view ? Object.assign({}, v) : { view: v }, { label: clip + ' ' + t, pre: () => Forge.samplePose(Forge.clips[clip], t, .5) }))));
    Forge.sheet(Object.assign({ file: out + id + '-p.jpg', cols: 3, size: [560, 560], target: [0, 21, 0], dist: 140 }, o || {}, { views })); Forge.resetScene(); return Object.keys(Forge.clips);
  };
  window.CLIP = (id, sfx, clip, times, views, o) => {
    const p = ModelProject.all.find(p => p.name === id); if (Project !== p) p.select();
    Forge.animSheet(clip, times, Object.assign({ file: out + id + '-' + sfx + '.jpg', views, size: [400, 420], cols: times.length, target: [0, 21, -4], dist: 170 }, o || {})); Animator.showDefaultPose(); Modes.options.edit.select(); return clip;
  };
  window.BUILDW = async id => {
    window.ASSET_DIR = dirOf(id); const t = Date.now(); run(repo + 'tools/blockbench/build.js');
    while (window.BUILD_DONE === false && Date.now() - t < 55000) await Forge.wait(200); return [window.BUILD_DONE, (Date.now() - t) / 1000, window.BUILD_REPORT && BUILD_REPORT.model];
  };
})();
