import { AlumniSection, Agenda, GallerySection, Integrity, Library, Mahad, StaffSection } from '@/Components/Home/Community';
import { AnnouncementBar, Hero, Stats } from '@/Components/Home/Lead';
import News from '@/Components/Home/News';
import { Achievements, Profile, ProgramsSection, Services, type Service } from '@/Components/Home/School';
import PublicLayout from '@/Layouts/PublicLayout';
import type { HomeSectionData } from '@/types';
import type { ComponentType } from 'react';

/* eslint-disable @typescript-eslint/no-explicit-any */
const SECTIONS: Record<string, ComponentType<{ s: any }>> = {
    announcement: AnnouncementBar,
    hero: Hero,
    stats: Stats,
    news: News,
    services: Services,
    achievements: Achievements,
    profile: Profile,
    programs: ProgramsSection,
    integrity: Integrity,
    mahad: Mahad,
    gallery: GallerySection,
    library: Library,
    staff: StaffSection,
    alumni: AlumniSection,
    agenda: Agenda,
};

/**
 * Sections, their order and their copy come from home_sections; unknown keys are skipped.
 * When both are shown, the service tiles sit beside the head of school's welcome instead of in their own section.
 */
export default function Home({ sections }: { sections: HomeSectionData[] }) {
    const profile = sections.find((s) => s.key === 'profile');
    const services = sections.find((s) => s.key === 'services') as HomeSectionData<{ items: Service[] }> | undefined;
    const merged = !!profile && !!services?.data.items.length;

    return (
        <PublicLayout>
            {sections.map((s) => {
                if (merged && s.key === 'services') return null;
                if (merged && s.key === 'profile') return <Profile key={s.key} s={s as HomeSectionData<any, any>} services={services!.data.items} />;
                const C = SECTIONS[s.key];
                return C ? <C key={s.key} s={s} /> : null;
            })}
        </PublicLayout>
    );
}
