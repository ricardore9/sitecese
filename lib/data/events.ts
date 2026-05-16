export interface Event {
    id: string;
    title: string;
    date: string;
    time: string;
    location: string;
    description: string;
    image?: string;
}

export const events: Event[] = [
    {
        id: "1",
        title: "Culto de Celebração",
        date: "2024-02-18",
        time: "19:00",
        location: "Santuário Principal",
        description: "Venha celebrar conosco e receber uma palavra impactante para sua semana.",
        image: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=800&q=80"
    },
    {
        id: "2",
        title: "Encontro de Casais",
        date: "2024-02-24",
        time: "19:30",
        location: "Salão Social",
        description: "Uma noite especial para fortalecer o casamento. Com jantar e palestra.",
        image: "https://images.unsplash.com/photo-1529634806980-85c3dd0034ac?w=800&q=80"
    },
    {
        id: "3",
        title: "Vigília Jovem",
        date: "2024-03-01",
        time: "23:00",
        location: "Anexo Jovem",
        description: "Uma madrugada de adoração, oração e comunhão.",
        image: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=800&q=80"
    }
];
