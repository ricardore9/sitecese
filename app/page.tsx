import { HeroSection } from '@/components/hero/HeroSection';
import { VisitorHub } from '@/components/bento/VisitorHub';
import { SermonLibrary } from '@/components/sermons/SermonLibrary';
import { ConnectForm } from '@/components/forms/ConnectForm';
import { JesusCTA } from '@/components/sections/JesusCTA';
import { Footer } from '@/components/layout/Footer';

import { LeadershipSection } from '@/components/sections/LeadershipSection';

import { AboutPreview } from '@/components/sections/AboutPreview';
import { FeaturedArticles } from '@/components/sections/FeaturedArticles';

export default function Home() {
    return (
        <main className="min-h-screen bg-background">
            <HeroSection />
            <VisitorHub />
            <AboutPreview />
            <FeaturedArticles />
            <SermonLibrary />
            <JesusCTA />
            <ConnectForm />
            <LeadershipSection />
            <Footer />
        </main>
    );
}
