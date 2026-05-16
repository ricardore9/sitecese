export interface Article {
    id: string;
    title: string;
    excerpt: string;
    content: string;
    author: string;
    date: string;
    image: string;
    slug: string;
}

export const articles: Article[] = [
    {
        id: "1",
        title: "5 Passos para uma Vida de Oração",
        excerpt: "Descubra como fortalecer seu relacionamento com Deus através da oração diária e intencional.",
        content: "Conteúdo completo do artigo aqui...",
        author: "Pr. Ricardo",
        date: "2024-02-10",
        image: "https://images.unsplash.com/photo-1491841550275-ad7854e35ca6?w=800&q=80",
        slug: "5-passos-vida-oracao"
    },
    {
        id: "2",
        title: "A Importância da Família",
        excerpt: "A família é o projeto original de Deus. Entenda o papel fundamental que ela desempenha na sociedade e na igreja.",
        content: "Conteúdo completo do artigo aqui...",
        author: "Pra. Maria",
        date: "2024-02-05",
        image: "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&q=80",
        slug: "importancia-da-familia"
    },
    {
        id: "3",
        title: "Servindo com Alegria",
        excerpt: "O serviço voluntário não é apenas sobre fazer coisas, mas sobre amar pessoas como Jesus amou.",
        content: "Conteúdo completo do artigo aqui...",
        author: "Bispo João",
        date: "2024-01-30",
        image: "https://images.unsplash.com/photo-1593113598340-089de31c3659?w=800&q=80",
        slug: "servindo-com-alegria"
    }
];
