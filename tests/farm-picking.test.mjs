import assert from 'node:assert/strict';
import test from 'node:test';
import { OrthographicCamera, Raycaster, Vector3 } from '../vendor/three.module.js';
import { surfaceAt } from '../acorn-farm/world.js';

// Project points through the same oblique view as the game, including camera follow.
function view(width, height, zoom = 1, x = 0, z = -.19) {
  const halfH = Math.max(11.64, 16.68 * height / width) / (2 * zoom);
  const halfW = halfH * width / height;
  const camera = new OrthographicCamera(-halfW, halfW, halfH, -halfH, .1, 100);
  camera.position.set(x, 16.35, z + 18.3);
  camera.lookAt(x, .15, z);
  camera.updateMatrixWorld();
  const ray = new Raycaster();
  return {
    at(ndc) {
      ray.setFromCamera(ndc, camera);
      return surfaceAt(ray);
    },
    world(x, y, z) {
      const ndc = new Vector3(x, y, z).project(camera);
      assert.ok(Math.abs(ndc.x) <= 1 && Math.abs(ndc.y) <= 1);
      return this.at(ndc);
    },
    pixel(x, y) {
      return this.at({ x: 2 * x / width - 1, y: 1 - 2 * y / height });
    },
  };
}

test('road below the cottage, shop and barn stays walkable in landscape and portrait', () => {
  for (const camera of [view(1180, 820), view(820, 1180), view(390, 844)]) {
    for (const x of [-5.3, -4.5, -3.55, -2.6, -1.9, -.4, .4, 1.5, 3.7, 4.68, 5.8]) {
      assert.equal(camera.world(x, .02, -1.02), 'road', 'road at x=' + x);
    }
    assert.equal(camera.world(-3.55, 1, -2.5), 'house');
    assert.equal(camera.world(-3.55, 3.5, -4), 'house');
    assert.equal(camera.world(.37, .5, -2.5), 'shop');
    assert.equal(camera.world(4.68, 1, -2.4), 'barn');
    assert.equal(camera.world(-7.15, .6, .76), 'well');
  }
});

test('the bottom edge of the cottage step is separate from the next road pixel', () => {
  const camera = view(1180, 820);
  assert.equal(camera.pixel(334, 344), 'house');
  assert.equal(camera.pixel(334, 345), 'road');
  assert.equal(camera.pixel(234, 315), null, 'grass beside the step');
  assert.equal(camera.pixel(918, 342), 'barn');
  assert.equal(camera.pixel(918, 345), 'road');
  assert.equal(camera.pixel(590, 310), 'shop');
  assert.equal(camera.pixel(590, 335), 'road');
});

test('moving and zooming the camera does not enlarge building targets onto paths', () => {
  for (const [x, kind] of [[-3.55, 'house'], [.37, 'shop'], [4.68, 'barn']]) {
    const camera = view(1180, 820, 1.92, x, -1.1);
    assert.equal(camera.world(x, 1, -2.5), kind);
    assert.equal(camera.world(x, .02, -1.38), 'road');
    assert.equal(camera.world(x, .02, -.82), 'road');
  }
});
