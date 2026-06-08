export interface ImpressionImage {
    title: string;
    caption: string;
    image: string;
    alt: string;
}

export interface ImpressionVideo {
    title: string;
    caption: string;
    embedId: string;
}

export interface CommunityDesign {
    title: string;
    creator: string;
    image: string;
    alt: string;
}

export const impressionImages: ImpressionImage[] = [
    {
        title: 'Atelier Materials',
        caption: 'Fabric pulls, neutral trims, and monochrome references prepared for a capsule review.',
        image: '/images/impressions/impression-01.png',
        alt: 'Flat-lay of neutral fabric swatches with a thread spool and tailor’s scissors',
    },
    {
        title: 'Pattern Session',
        caption: 'Early pattern drafting focused on proportion, dropped shoulders, and controlled volume.',
        image: '/images/impressions/impression-02.png',
        alt: 'Paper garment pattern piece with a wooden ruler and pins on a neutral surface',
    },
    {
        title: 'Studio Fitting',
        caption: 'Fitting notes captured around sleeve break, hem tension, and silhouette balance.',
        image: '/images/impressions/impression-03.png',
        alt: 'Tailoring dress form with a measuring tape draped over it in a studio',
    },
];

export const impressionVideos: ImpressionVideo[] = [
    {
        title: 'Fashion Portfolio Process',
        caption: 'Concept building and development workflow from sketch to collection framing.',
        embedId: 'I4XgPNdBdeM',
    },
    {
        title: 'Research and Design Direction',
        caption: 'A concise breakdown of translating inspiration into a focused fashion concept.',
        embedId: 'n3rCHvldW7Y',
    },
    {
        title: 'Collection Development Notes',
        caption: 'A process-led look at building a coherent garment story and visual language.',
        embedId: 'kn7e75j0N50',
    },
];

export const communityDesigns: CommunityDesign[] = [
    {
        title: 'Nocturne Utility Hoodie',
        creator: 'Mila K.',
        image: '/images/community/design-01.png',
        alt: 'Black oversized utility hoodie community concept',
    },
    {
        title: 'Soft Tailoring Set',
        creator: 'Jonas R.',
        image: '/images/community/design-02.png',
        alt: 'Taupe soft-tailored blazer and wide trousers set',
    },
    {
        title: 'Contour Print Pullover',
        creator: 'Aya T.',
        image: '/images/community/design-03.png',
        alt: 'Black crewneck pullover with a tonal contour-line print on the chest',
    },
];
