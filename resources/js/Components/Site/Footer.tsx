import Icon, { type IconName } from '@/Components/Icon';
import SiteLogo from '@/Components/Site/SiteLogo';
import SmartLink from '@/Components/Site/SmartLink';
import { telHref, useMenu, useSite, waHref } from '@/lib/site';

const socials: { key: string; icon: IconName; label: string }[] = [
    { key: 'social_instagram', icon: 'instagram', label: 'Instagram' },
    { key: 'social_facebook', icon: 'facebook', label: 'Facebook' },
    { key: 'social_youtube', icon: 'youtube', label: 'YouTube' },
    { key: 'social_x', icon: 'x', label: 'X' },
    { key: 'social_tiktok', icon: 'tiktok', label: 'TikTok' },
];

export default function Footer() {
    const { text } = useSite();
    const links = useMenu('footer');
    const activeSocials = socials.filter((s) => text(s.key));

    return (
        <footer className="bg-d text-tl on-dark">
            <div className="container-site grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-4 lg:col-span-1">
                    <SiteLogo inverse />
                    <p className="text-sm leading-relaxed">{text('footer_about')}</p>
                </div>

                <div>
                    <h2 className="mb-4 text-lg text-white">{text('footer_contact_title')}</h2>
                    <ul className="space-y-3 text-sm">
                        {text('address') && (
                            <li className="flex gap-2">
                                <Icon name="mapPin" size={18} className="mt-0.5 shrink-0 text-a" />
                                {text('maps_url') ? (
                                    <a href={text('maps_url')} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                        {text('address')}
                                    </a>
                                ) : (
                                    <span>{text('address')}</span>
                                )}
                            </li>
                        )}
                        {text('phone') && (
                            <li className="flex gap-2">
                                <Icon name="phone" size={18} className="mt-0.5 shrink-0 text-a" />
                                <a href={telHref(text('phone'))} className="hover:underline">{text('phone')}</a>
                            </li>
                        )}
                        {text('whatsapp') && (
                            <li className="flex gap-2">
                                <Icon name="chat" size={18} className="mt-0.5 shrink-0 text-a" />
                                <a href={waHref(text('whatsapp'))} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                    {text('contact_person') || text('whatsapp')}
                                </a>
                            </li>
                        )}
                        {[text('email'), text('email_official')].filter(Boolean).map((email) => (
                            <li key={email} className="flex gap-2">
                                <Icon name="mail" size={18} className="mt-0.5 shrink-0 text-a" />
                                <a href={`mailto:${email}`} className="break-all hover:underline">{email}</a>
                            </li>
                        ))}
                    </ul>
                </div>

                {links.length > 0 && (
                    <div>
                        <h2 className="mb-4 text-lg text-white">{text('footer_links_title')}</h2>
                        <ul className="space-y-2 text-sm">
                            {links.map((m) =>
                                m.href ? (
                                    <li key={m.id}>
                                        <SmartLink href={m.href} newTab={m.new_tab} className="inline-flex min-h-8 items-center gap-1.5 hover:underline">
                                            {m.label}
                                        </SmartLink>
                                    </li>
                                ) : null,
                            )}
                        </ul>
                    </div>
                )}

                {activeSocials.length > 0 && (
                    <div>
                        <h2 className="mb-4 text-lg text-white">{text('footer_social_title')}</h2>
                        <ul className="flex flex-wrap gap-2">
                            {activeSocials.map((s) => (
                                <li key={s.key}>
                                    <a
                                        href={text(s.key)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={s.label}
                                        className="flex h-11 w-11 items-center justify-center rounded-md border border-white/20 text-white hover:bg-p"
                                    >
                                        <Icon name={s.icon} />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
            <div className="border-t border-white/15">
                <p className="container-site py-4 text-xs">{text('footer_copyright')}</p>
            </div>
        </footer>
    );
}
