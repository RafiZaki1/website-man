import Icon from '@/Components/Icon';
import SmartLink from '@/Components/Site/SmartLink';
import { telHref, useMenu, useSite } from '@/lib/site';

export default function Topbar() {
    const { text } = useSite();
    const items = useMenu('topbar');
    const phone = text('phone');
    const email = text('email');

    return (
        <div className="bg-d text-sm text-white on-dark">
            <div className="container-site flex min-h-10 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1.5">
                <p className="hidden md:block">{text('topbar_text')}</p>
                <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
                    {phone && (
                        <li>
                            <a href={telHref(phone)} className="inline-flex items-center gap-1.5 hover:underline">
                                <Icon name="phone" size={16} />
                                {phone}
                            </a>
                        </li>
                    )}
                    {email && (
                        <li className="hidden sm:block">
                            <a href={`mailto:${email}`} className="inline-flex items-center gap-1.5 hover:underline">
                                <Icon name="mail" size={16} />
                                {email}
                            </a>
                        </li>
                    )}
                    {items.map((m) =>
                        m.href ? (
                            <li key={m.id}>
                                <SmartLink href={m.href} newTab={m.new_tab} className="hover:underline">
                                    {m.label}
                                </SmartLink>
                            </li>
                        ) : null,
                    )}
                </ul>
            </div>
        </div>
    );
}
