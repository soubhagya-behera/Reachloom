export interface SampleProfileValues {
  name: string;
  headline: string;
  location: string;
  education: string;
  experience: string;
  skills: string;
  interests: string;
}

export const SAMPLE_PROFILE: SampleProfileValues = {
  name: 'Alex Sharma',
  headline: 'Product engineer interested in venture-backed fintech and consumer AI',
  location: 'Bengaluru',
  // No comma inside a single fact: the manual form splits fields on commas.
  education: 'B.Tech Computer Science',
  experience: 'Frontend engineer intern',
  skills: 'Venture capital, Product management, TypeScript, React',
  interests: 'consumer AI, fintech, early-stage startups',
};
