// Route metadata (spec v0.3 §4.7). Encodes the behaviour App.tsx had hard-coded, so the refactor is verifiable
// by test (tests/routes.test.mjs compares against the original logic for every route).
export const ROUTE_IDS = [
  'home',
  'map',
  'story',
  'mother',
  'lesson',
  'learn',
  'world',
  'tasks',
  'picturebook/s01e01',
  'picturebooks',
  'picturebooks/season-1',
  'picturebooks/season-2',
  'picturebooks/season-3',
  'picturebooks/season-4',
] as const;
export type RouteId = (typeof ROUTE_IDS)[number];

export type RouteMeta = {
  child: boolean; // child-mode class and child-side navigation
  adultMode: boolean; // adult-mode class
  tasksMode: boolean; // tasks-mode class
  homeLayout: boolean; // home-layout class
  navParent: 'home' | 'map' | 'mother' | 'tasks' | null; // highlighted top-nav item
  backTarget: RouteId; // target of the back button
  backDir: 'ltr' | undefined; // direction of the back row
  modeSwitch: boolean; // show "switch side" button
  modeSwitchTo: RouteId; // target of that button
};

export function routeMeta(route: RouteId): RouteMeta {
  const child = route === 'map' || route === 'story';
  const mother = route === 'mother' || route === 'lesson' || route === 'learn' || route === 'world';
  let navParent: RouteMeta['navParent'] = null;
  if (route === 'home' || route === 'map' || route === 'mother' || route === 'tasks') navParent = route;
  if (route === 'story') navParent = 'map';
  if (route === 'lesson' || route === 'learn' || route === 'world') navParent = 'mother';
  const backTarget: RouteId =
    route === 'story'
      ? 'map'
      : route === 'lesson' || route === 'learn' || route === 'world'
        ? 'mother'
        : route.startsWith('picturebook/')
          ? 'picturebooks/season-1'
          : route.startsWith('picturebooks/')
            ? 'picturebooks'
            : 'home';
  return {
    child,
    adultMode: mother,
    tasksMode: route === 'tasks',
    homeLayout:
      route === 'home' ||
      route.startsWith('picturebooks') ||
      child ||
      mother ||
      route === 'tasks' ||
      route.startsWith('picturebook/'),
    navParent,
    backTarget,
    backDir: route.startsWith('picturebook/') ? 'ltr' : undefined,
    modeSwitch: child || mother,
    modeSwitchTo: child ? 'mother' : 'map',
  };
}
