// A page with its own sub-screens (the Learn page's word book, lesson, practice) sets this so the top "Back" button
// first returns to that page's overview. The handler returns true when it used the click.
export const backGuard: {current: (() => boolean) | null} = {current: null};
