export function StructuredData() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Church",
        "name": "Igreja CESE - Comunidade Evangélica Senhor dos Exércitos",
        "image": "https://www.igrejacese.com.br/novo/images/logo-cese.png",
        "address": {
            "@type": "PostalAddress",
            "streetAddress": "Av. Presidente João Café Filho, 2209",
            "addressLocality": "São Bernardo do Campo",
            "addressRegion": "SP",
            "postalCode": "09812-000",
            "addressCountry": "BR"
        },
        "geo": {
            "@type": "GeoCoordinates",
            "latitude": -23.714,
            "longitude": -46.585
        },
        "url": "https://www.igrejacese.com.br",
        "email": "igrejacese@gmail.com",
        "openingHoursSpecification": [
            { "@type": "OpeningHoursSpecification", "dayOfWeek": "Tuesday", "opens": "14:00", "closes": "16:00" },
            { "@type": "OpeningHoursSpecification", "dayOfWeek": "Thursday", "opens": "20:00", "closes": "22:00" },
            { "@type": "OpeningHoursSpecification", "dayOfWeek": "Friday", "opens": "20:00", "closes": "22:00" },
            { "@type": "OpeningHoursSpecification", "dayOfWeek": "Sunday", "opens": "09:30", "closes": "11:30" },
            { "@type": "OpeningHoursSpecification", "dayOfWeek": "Sunday", "opens": "18:00", "closes": "20:30" }
        ],
        "sameAs": [
            "https://instagram.com/igrejacese",
            "https://facebook.com/igrejacese",
            "https://youtube.com/igrejacese"
        ]
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    );
}
