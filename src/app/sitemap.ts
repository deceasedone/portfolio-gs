import type { MetadataRoute } from 'next';
import { portfolio } from '@/content/portfolio';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/classic', '/classic/projects', '/classic/ai-lab', '/desktop', '/play'].map(path => ({ url: portfolio.url + path }));
}
