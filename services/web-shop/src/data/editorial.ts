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
        image: '/images/impressions/impression-01.svg',
        alt: 'Abstract fashion materials board with neutral fabric swatches and tailoring tools',
    },
    {
        title: 'Pattern Session',
        caption: 'Early pattern drafting focused on proportion, dropped shoulders, and controlled volume.',
        image: '/images/impressions/impression-02.svg',
        alt: 'Minimal fashion pattern drafting scene with oversized garment outlines',
    },
    {
        title: 'Studio Fitting',
        caption: 'Fitting notes captured around sleeve break, hem tension, and silhouette balance.',
        image: '/images/impressions/impression-03.svg',
        alt: 'Editorial studio fitting illustration with model silhouette and fitting markers',
    },
    {
        title: 'Monochrome Print Tests',
        caption: 'Small-batch print explorations for chest graphics, back statements, and tonal branding.',
        image: '/images/impressions/impression-04.svg',
        alt: 'Graphic print test board for minimalist fashion garments',
    },
    {
        title: 'Production Floor',
        caption: 'Sewing, pressing, and finishing references from a premium small-run production rhythm.',
        image: '/images/impressions/impression-05.svg',
        alt: 'Fashion production floor illustration with sewing and finishing stations',
    },
    {
        title: 'Final Lookbook Light',
        caption: 'Soft directional light and restrained composition used for studio imagery.',
        image: '/images/impressions/impression-06.svg',
        alt: 'Minimal lookbook lighting scene with fashion silhouette',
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
        image: '/images/community/design-01.svg',
        alt: 'Dark oversized hoodie community concept with minimal utility graphics',
    },
    {
        title: 'Soft Tailoring Set',
        creator: 'Jonas R.',
        image: '/images/community/design-02.svg',
        alt: 'Community design showing soft tailoring separates in a monochrome palette',
    },
    {
        title: 'Contour Print Pullover',
        creator: 'Aya T.',
        image: '/images/community/design-03.svg',
        alt: 'Minimal pullover concept with contour line print by community creator',
    },
    {
        title: 'Transit Layering Study',
        creator: 'Leah P.',
        image: '/images/community/design-04.svg',
        alt: 'Editorial layering study with oversized coat and knitwear',
    },
    {
        title: 'Stonewashed Studio Tee',
        creator: 'Marco N.',
        image: '/images/community/design-05.svg',
        alt: 'Boxy T-shirt community design with subtle studio branding',
    },
    {
        title: 'Precision Bomber Capsule',
        creator: 'Sora V.',
        image: '/images/community/design-06.svg',
        alt: 'Community capsule concept centered on a clean cropped bomber silhouette',
    },
];
