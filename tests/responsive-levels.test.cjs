const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
test('portrait phones and tablets use vertical decks without changing level identity', () => {
  const source = fs.readFileSync('game/Data.js', 'utf8');
  for (const [width,height] of [[360,800],[402,874],[412,915],[768,1024],[1024,1366],[1366,768]]) {
    const context = { window: { innerWidth:width, innerHeight:height }, navigator:{userAgent:'Desktop'} };
    vm.runInNewContext(source, context);
    const levels=context.window.getLevelsForDevice();
    levels.forEach((level,index) => {
      assert.equal(level.cols*level.rows,context.window.LEVELS_BASE[index].pairs*2);
      assert.equal(level.label,context.window.LEVELS_BASE[index].label);
    });
    assert.equal(levels[2].cols,height>width?2:5);
  }
});
