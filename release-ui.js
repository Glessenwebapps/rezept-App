/* Jakobs Rezeptbuch – Release 0.3.3 UI-Anpassungen
   Ergänzt nur Darstellung und Einstiegspunkte; die Rezeptlogik bleibt in app.js. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);

  function createAddButton(location) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'new-recipe-icon';
    button.setAttribute('aria-label', 'Neues Rezept anlegen');
    button.title = 'Neues Rezept';
    button.innerHTML = '<span aria-hidden="true">+</span>';
    button.addEventListener('click', () => $('#newRecipeBtn')?.click());
    location.append(button);
  }

  function enhance() {
    const startAction = $('.start-primary-action');
    const startHeading = $('.welcome-row');
    if (startAction) startAction.hidden = true;
    if (startHeading && !$('.new-recipe-icon', startHeading)) createAddButton(startHeading);

    const recipesHeading = $('#recipesView .page-heading');
    if (recipesHeading && !$('.new-recipe-icon', recipesHeading)) createAddButton(recipesHeading);

    document.querySelectorAll('.recipe-card .card-image.placeholder').forEach(placeholder => {
      if (placeholder.classList.contains('category-placeholder')) return;
      const card = placeholder.closest('.recipe-card');
      const sourceIcon = $('.card-top .category-icon', card);
      if (!sourceIcon) return;
      placeholder.replaceChildren(sourceIcon.cloneNode(true));
      placeholder.classList.add('category-placeholder');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enhance, { once: true });
  else enhance();
  const observer = new MutationObserver(enhance);
  observer.observe(document.body, { childList: true, subtree: true });
})();
