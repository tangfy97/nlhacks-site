export const messages = {
  en: {
    pageTitle: 'nlhacks · Living in the Netherlands', homeTitle: 'Living in the Netherlands',
    skip: 'Skip to content', home: 'Home', saved: 'Saved',
    searchLabel: 'Search guides, hacks and terms', searchPlaceholder: 'Find a guide, hack or term', clearSearch: 'Clear search', searchResults: 'Search results',
    showDutch: 'Dutch terms', allGuides: 'All guides',
    savedGuides: 'Saved guides', breadcrumb: 'Breadcrumb',
    articleNotice: 'Guide in preparation',
    relatedGuides: 'Related guides',
    save: 'Save', unsave: 'Remove from saved', saveGuide: 'Save “{title}”', unsaveGuide: 'Remove “{title}” from saved',
    savedAnnouncement: 'Guide saved.', unsavedAnnouncement: 'Guide removed from saved.',
    noSaved: 'No guides saved on this device yet.', noMatches: 'No results for “{query}”.',
    guideCount: '{count} guides', oneGuide: '1 guide',
    resultsAnnouncement: '{count} results.',
  },
};

export function translate(language, key, values = {}) {
  let value = messages[language]?.[key] ?? messages.en[key] ?? key;
  for (const [name, replacement] of Object.entries(values)) value = value.replaceAll(`{${name}}`, () => String(replacement));
  return value;
}
