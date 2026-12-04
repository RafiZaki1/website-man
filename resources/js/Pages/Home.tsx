import { AlumniSection, Agenda, GallerySection, Integrity, Library, Mahad, StaffSection } from '@/Components/Home/Community';
import { AnnouncementBar, Hero, Stats } from '@/Components/Home/Lead';
import News from '@/Components/Home/News';
import { Achievements, Profile, ProgramsSection, Services } from '@/Components/Home/School';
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

/** Sections, their order and their copy come from home_sections; unknown keys are skipped. */
export default function Home({ sections }: { sections: HomeSectionData[] }) {
    return (
        <PublicLayout>
            {sections.map((s) => {
                const C = SECTIONS[s.key];
                return C ? <C key={s.key} s={s} /> : null;
            })}
        </PublicLayout>
    );
}
