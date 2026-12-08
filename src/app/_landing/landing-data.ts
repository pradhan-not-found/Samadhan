import type { CSSProperties } from 'react';

/** Stacking order of the scroll-stacked "card pages", read by App.css. */
export const stack = (index: number): CSSProperties => ({ '--stack-index': index }) as CSSProperties;

export const PARTNER_LOGOS = [
  { src: '/logos/CPGRAMS.png', alt: 'CPGRAMS' },
  { src: '/logos/NUDM (National Urban Digital Mission).png', alt: 'National Urban Digital Mission' },
  { src: '/logos/jalsakthi.png', alt: 'Ministry of Jal Shakti' },
  { src: '/logos/ministry of healthcare.png', alt: 'Ministry of Health and Family Welfare' },
  { src: '/logos/ministry of houssing .png', alt: 'Ministry of Housing and Urban Affairs' },
  { src: '/logos/powermisnister.png', alt: 'Ministry of Power' },
];

export const TESTIMONIALS = [
  {
    name: 'Rahul S.',
    city: 'Kolkata',
    text: 'I’ve been complaining about the massive pothole on EM Bypass for three months. It’s a severe safety hazard, but no one from the municipality has even acknowledged the issue.',
  },
  {
    name: 'Priya M.',
    city: 'Delhi',
    text: 'The streetlights in Sector 4 have been out for weeks. I filed a report on the official portal, but it just says ‘Pending’ with no timeline or updates on resolution.',
  },
  {
    name: 'Anil K.',
    city: 'Mumbai',
    text: 'We have a huge garbage dump accumulating near the local school. I’ve tweeted, emailed, and called the authorities, but the issue hasn’t been resolved yet.',
  },
  {
    name: 'Sneha R.',
    city: 'Chennai',
    text: 'Waterlogging during the monsoon is getting worse every year. We submit complaints, but there’s absolutely no transparency on whether any action is actually being taken.',
  },
  {
    name: 'Vikram T.',
    city: 'Bangalore',
    text: 'There’s a broken water pipe wasting hundreds of liters of water in our neighborhood. I complained weeks ago, but the authorities still haven’t sent anyone.',
  },
  {
    name: 'Meera D.',
    city: 'Pune',
    text: 'I feel completely unheard. I filed a grievance about illegal encroachment on the footpath, but my complaint was closed without any actual resolution on the ground.',
  },
];
