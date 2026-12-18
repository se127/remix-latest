// Runs synchronously in <head> before the stylesheet. Hiding the native scrollbar
// here prevents a flash before the deferred browser entry module initializes.
export const scrollAreaInitScript = `document.documentElement.dataset.scrollAreas='enhanced';`