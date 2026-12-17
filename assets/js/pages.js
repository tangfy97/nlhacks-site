/** The address of a guide's own page, which works without JavaScript. Never change one that is live. */
export const pageOf = ({id, slug = id}) => `/guide/${slug}/`;
