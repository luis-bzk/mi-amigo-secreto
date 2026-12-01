import { describe, expect, it } from 'vitest';
import { findGuide, GUIDES } from './content';

describe('guides content', () => {
  it('has unique, URL-safe slugs', () => {
    const slugs = GUIDES.map((guide) => guide.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('keeps titles and descriptions within what Google shows', () => {
    for (const guide of GUIDES) {
      expect(guide.metaTitle.length, guide.slug).toBeLessThanOrEqual(60);
      expect(guide.description.length, guide.slug).toBeLessThanOrEqual(170);
      expect(guide.description.length, guide.slug).toBeGreaterThanOrEqual(100);
      expect(guide.sections.length, guide.slug).toBeGreaterThanOrEqual(3);
    }
  });

  it('finds a guide by slug', () => {
    expect(findGuide('amigo-secreto-virtual')?.title).toContain('virtual');
    expect(findGuide('no-existe')).toBeUndefined();
  });
});
