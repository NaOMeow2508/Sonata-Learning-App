import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ROUTE_IDS, routeMeta} from '../src/routes.ts';
import {getRoute, getPick, hashFor, pickTargets} from '../src/services/learningProgress.ts';

// Original hard-coded logic from App.tsx (before routeMeta), kept here as the reference for equivalence.
function legacy(route) {
  const child = route === 'map' || route === 'story';
  const mother = route === 'mother' || route === 'lesson' || route === 'learn' || route === 'world';
  const navParent = route === 'story' ? 'map' : route === 'lesson' || route === 'learn' || route === 'world' ? 'mother' : ['home', 'map', 'mother', 'tasks'].includes(route) ? route : null;
  const backTarget =
    route === 'story' ? 'map' : route === 'lesson' || route === 'learn' || route === 'world' ? 'mother' :
    route.startsWith('picturebook/') ? 'picturebooks/season-1' :
    route.startsWith('picturebooks/') ? 'picturebooks' : 'home';
  return {
    child,
    adultMode: mother,
    tasksMode: route === 'tasks',
    homeLayout: route === 'home' || route.startsWith('picturebooks') || child || mother || route === 'tasks' || route.startsWith('picturebook/'),
    navParent,
    backTarget,
    backDir: route.startsWith('picturebook/') ? 'ltr' : undefined,
    modeSwitch: child || mother,
    modeSwitchTo: child ? 'mother' : 'map',
  };
}

for (const route of ROUTE_IDS) {
  test(`routeMeta("${route}") equals the original App.tsx behaviour`, () => {
    assert.deepEqual(routeMeta(route), legacy(route));
  });
}

test('old per-scene picturebook links open the merged episode',()=>{
  assert.equal(getRoute('#/picturebook/s01e01-sc01'), 'picturebook/s01e01');
  assert.equal(getRoute('#/picturebook/s01e01-sc02'), 'picturebook/s01e01');
});

test('ROUTE_IDS matches the getRoute whitelist exactly (same set, same order)', () => {
  for (const id of ROUTE_IDS) assert.equal(getRoute('#/' + id), id);
  assert.equal(getRoute('#/unknown'), 'home');
  assert.equal(getRoute('#/picturebook/s01e01/extra'), 'home');
  assert.equal(ROUTE_IDS.length, 14);
});

test('episode picker: the "for" query keeps the route, and only season pages carry a target', () => {
  for (const pick of pickTargets) {
    assert.equal(hashFor('picturebooks', pick), `#/picturebooks?for=${pick}`);
    assert.equal(getRoute(hashFor('picturebooks', pick)), 'picturebooks');
    assert.equal(getPick(hashFor('picturebooks', pick)), pick);
    assert.equal(getRoute(hashFor('picturebooks/season-1', pick)), 'picturebooks/season-1');
    assert.equal(getPick(hashFor('picturebooks/season-3', pick)), pick);
  }
  assert.equal(getPick('#/picturebooks'), null);
  assert.equal(getPick('#/picturebooks?for=nope'), null);
  assert.equal(getPick('#/map?for=mother'), null);
  assert.equal(getRoute('#/map?for=mother'), 'map');
  assert.equal(hashFor('map'), '#/map');
});
