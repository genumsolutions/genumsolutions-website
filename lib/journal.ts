export type JournalPost = {
  id: string;
  tag: string;
  title: string;
  /** Short excerpt shown on the /journal list and in cards. */
  text: string;
  /** Full article body (paragraphs separated by blank lines); falls back to text. */
  body?: string;
};
