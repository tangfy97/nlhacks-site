export const messages = {
  en: {
    pageTitle: 'nlhacks · Living in the Netherlands', homeTitle: 'Living in the Netherlands',
    skip: 'Skip to content', quickLinks: 'Quick links', home: 'Home', firstSteps: 'Checklist', saved: 'Saved',
    searchLabel: 'Search guides', searchPlaceholder: 'Search', clearSearch: 'Clear search', searchResults: 'Search results',
    showDutch: 'Dutch terms', menu: 'Menu', topics: 'Topics', allGuides: 'All guides', inPreparation: 'Content in preparation',
    savedGuides: 'Saved guides', checklistProgress: 'Checklist progress', breadcrumb: 'Breadcrumb',
    articleNotice: 'Content in preparation', articleOutline: 'On this page', beforeYouStart: 'Before you start',
    stepByStep: 'Steps', usefulResources: 'Resources', relatedGuides: 'Related information',
    save: 'Save', unsave: 'Remove from saved', savedState: 'Saved', saveGuide: 'Save “{title}”', unsaveGuide: 'Remove “{title}” from saved',
    savedAnnouncement: 'Guide saved.', unsavedAnnouncement: 'Guide removed from saved.',
    noSaved: 'No saved guides.', noMatches: 'No results for “{query}”.',
    guideCount: '{count} guides', oneGuide: '1 guide', resultCount: '{count} results', oneResult: '1 result', stageCount: '{done} of {total} completed',
    viewGuide: 'Open guide: {title}', resultsAnnouncement: '{count} results.',
  },
};

export function translate(language, key, values = {}) {
  let value = messages[language]?.[key] ?? messages.en[key] ?? key;
  for (const [name, replacement] of Object.entries(values)) value = value.replaceAll(`{${name}}`, () => String(replacement));
  return value;
}
