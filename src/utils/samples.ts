import { Bookmark } from '~/src/store/bookmarks';

export type SampleCategory = 'Mixed' | 'News' | 'Gossip' | 'Articles' | 'Dev & Design' | 'Learning' | 'Lifestyle';

export function getSamples(category: SampleCategory): Array<Pick<Bookmark, 'url' | 'title' | 'tags'>> {
    switch (category) {
        case 'News':
            return [
                { url: 'https://www.bbc.com/news', title: 'BBC News', tags: ['news', 'world'] },
                { url: 'https://apnews.com', title: 'Associated Press', tags: ['news'] },
                { url: 'https://www.reuters.com', title: 'Reuters', tags: ['news', 'business'] },
            ];
        case 'Gossip':
            return [
                { url: 'https://www.tmz.com', title: 'TMZ', tags: ['gossip', 'entertainment'] },
                { url: 'https://people.com', title: 'People Magazine', tags: ['celebs', 'entertainment'] },
                { url: 'https://www.eonline.com', title: 'E! Online', tags: ['pop-culture'] },
            ];
        case 'Articles':
            return [
                { url: 'https://medium.com', title: 'Medium', tags: ['articles', 'reading'] },
                { url: 'https://nautil.us', title: 'Nautilus', tags: ['science', 'longform'] },
                { url: 'https://longreads.com', title: 'Longreads', tags: ['longform'] },
            ];
        case 'Dev & Design':
            return [
                { url: 'https://smashingmagazine.com', title: 'Smashing Magazine', tags: ['design', 'web'] },
                { url: 'https://css-tricks.com', title: 'CSS-Tricks', tags: ['css', 'frontend'] },
                { url: 'https://news.ycombinator.com', title: 'Hacker News', tags: ['tech', 'news'] },
            ];
        case 'Learning':
            return [
                { url: 'https://khanacademy.org', title: 'Khan Academy', tags: ['learning', 'education'] },
                { url: 'https://coursera.org', title: 'Coursera', tags: ['courses'] },
                { url: 'https://wikipedia.org', title: 'Wikipedia', tags: ['reference'] },
            ];
        case 'Lifestyle':
            return [
                { url: 'https://www.bonappetit.com', title: 'Bon Appétit', tags: ['food', 'recipes'] },
                { url: 'https://www.goodhousekeeping.com', title: 'Good Housekeeping', tags: ['home', 'life'] },
                { url: 'https://www.runnersworld.com', title: "Runner's World", tags: ['fitness'] },
            ];
        case 'Mixed':
        default:
            return [
                { url: 'https://theverge.com', title: 'The Verge', tags: ['tech', 'news'] },
                { url: 'https://espn.com', title: 'ESPN', tags: ['sports'] },
                { url: 'https://vogue.com', title: 'Vogue', tags: ['fashion'] },
            ];
    }
}

export const SAMPLE_CATEGORIES: SampleCategory[] = ['Mixed', 'News', 'Gossip', 'Articles', 'Dev & Design', 'Learning', 'Lifestyle'];

// Simple covers so collections look great out of the box (royalty‑free/placeholder)
export const SAMPLE_COVERS: Record<SampleCategory, string> = {
  'Mixed': 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&q=60',
  'News': 'https://images.unsplash.com/photo-1516245834210-c4c142787335?w=1200&q=60',
  'Gossip': 'https://images.unsplash.com/photo-1517479149777-5f3b1511d5ad?w=1200&q=60',
  'Articles': 'https://images.unsplash.com/photo-1519337265831-281ec6cc8514?w=1200&q=60',
  'Dev & Design': 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=60',
  'Learning': 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&q=60',
  'Lifestyle': 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&q=60',
};


