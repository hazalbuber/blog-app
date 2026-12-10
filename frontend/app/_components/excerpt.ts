export const EXCERPT_LENGTH = 200;

// Excerpt is a short preview of the post content, used on the home page.
export function excerpt(content: string): string {
  if (content.length <= EXCERPT_LENGTH) return content;
  const cut = content.slice(0, EXCERPT_LENGTH);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}
