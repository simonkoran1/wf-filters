/*!
 * wf-filters.js
 * Lightweight CMS filtering for Webflow
 * github.com/simonkoran1/wf-filters
 *
 * Attributes:
 *   wf-element="list"       — CMS collection list (w-dyn-items)
 *   wf-element="filters"    — Filter form wrapper
 *   wf-element="clear"      — Clear all filters button
 *   wf-field="tag"          — Tag field on hidden data divs inside each item
 *   wf-value="Your Tag"     — Filter value on checkbox inputs
 *   wf-activeclass="is-active" — Class to toggle on checked filter label
 *   wf-emptyfacet="hide"    — Hide filter pill if no items match
 *   wf-empty                — Empty state div shown when collection has no results
 */

(function () {
  const FILTER_FIELD  = 'wf-field';
  const FILTER_VALUE  = 'wf-value';
  const FILTER_ACTIVE = 'wf-activeclass';
  const LIST_ELEMENT  = 'wf-element';

  function getActiveFilters() {
    const active = {};
    document.querySelectorAll(`[${FILTER_VALUE}]`).forEach(cb => {
      if (cb.checked) {
        const field = cb.getAttribute(FILTER_FIELD) || cb.name;
        const value = cb.getAttribute(FILTER_VALUE);
        if (!active[field]) active[field] = [];
        active[field].push(value.toLowerCase());
      }
    });
    return active;
  }

  function getItemTags(item) {
    const tags = {};
    item.querySelectorAll(`[${FILTER_FIELD}]`).forEach(el => {
      const field = el.getAttribute(FILTER_FIELD);
      const value = el.textContent.trim().toLowerCase();
      if (!value) return;
      if (!tags[field]) tags[field] = [];
      tags[field].push(value);
    });
    return tags;
  }

  function itemMatchesFilters(item, activeFilters) {
    if (Object.keys(activeFilters).length === 0) return true;
    const itemTags = getItemTags(item);
    return Object.entries(activeFilters).every(([field, values]) => {
      return values.some(v => (itemTags[field] || []).includes(v));
    });
  }

  function getAllAvailableTagValues() {
    const available = {};
    document.querySelectorAll(`[${LIST_ELEMENT}="list"] [role="listitem"]`).forEach(item => {
      Object.entries(getItemTags(item)).forEach(([field, values]) => {
        if (!available[field]) available[field] = new Set();
        values.forEach(v => available[field].add(v));
      });
    });
    return available;
  }

  function updateEmptyFacets() {
    const available = getAllAvailableTagValues();
    document.querySelectorAll('[wf-emptyfacet="hide"]').forEach(filterItem => {
      const input = filterItem.querySelector(`[${FILTER_VALUE}]`);
      if (!input) return;
      const field = input.getAttribute(FILTER_FIELD) || input.name;
      const value = input.getAttribute(FILTER_VALUE).toLowerCase();
      filterItem.style.display = (available[field] || new Set()).has(value) ? '' : 'none';
    });
  }

  function applyFilters() {
    const activeFilters = getActiveFilters();

    document.querySelectorAll(`[${LIST_ELEMENT}="list"]`).forEach(list => {
      const items = list.querySelectorAll('[role="listitem"]');
      let visibleCount = 0;

      items.forEach(item => {
        const visible = itemMatchesFilters(item, activeFilters);
        item.style.display = visible ? '' : 'none';
        if (visible) visibleCount++;
      });

      const emptyEl = list.closest('[class*="category"], [class*="highlighted"]')?.querySelector('[wf-empty]')
        ?? list.closest('.w-dyn-list')?.querySelector('[wf-empty]');
      if (emptyEl) {
        emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    });
  }

  function clearFilters() {
    document.querySelectorAll(`[${FILTER_VALUE}]`).forEach(input => {
      if (!input.checked) return;
      input.checked = false;
      const activeClass = input.getAttribute(FILTER_ACTIVE) || 'is-active';
      input.closest('label')?.classList.remove(activeClass);
    });
    applyFilters();
  }

  function init() {
    document.querySelectorAll(`[${FILTER_VALUE}]`).forEach(input => {
      const activeClass = input.getAttribute(FILTER_ACTIVE) || 'is-active';
      input.addEventListener('change', () => {
        input.closest('label')?.classList.toggle(activeClass, input.checked);
        applyFilters();
      });
    });

    document.querySelectorAll(`[${LIST_ELEMENT}="clear"]`).forEach(btn => {
      btn.addEventListener('click', e => { e.preventDefault(); clearFilters(); });
    });

    updateEmptyFacets();
    applyFilters();
  }

  document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', init)
    : init();
})();
