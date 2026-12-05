import Icon from '@/Components/Icon';
import SmartLink from '@/Components/Site/SmartLink';
import { telHref, useMenu, useSite } from '@/lib/site';

export default function Topbar() {
    const { text } = useSite();
    const items = useMenu('topbar');
    const phone = text('phone');
    const email = text('email');

    return (
        <div className="bg-d text-[0.8125rem] text-tl on-dark">
            <div className="container-site flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1">
                <p className="hidden md:block">{text('topbar_text')}</p>
                <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 [&>li+li]:border-l [&>li+li]:border-white/15 [&>li+li]:pl-5">
                    {phone && (
                        <li>
                            <a href={telHref(phone)} className="inline-flex min-h-9 items-center gap-1.5 hover:text-white">
                                <Icon name="phone" size={14} />
                                {phone}
                            </a>
                        </li>
                    )}
                    {email && (
                        <li className="hidden sm:block">
                            <a href={`mailto:${email}`} className="inline-flex min-h-9 items-center gap-1.5 hover:text-white">
                                <Icon name="mail" size={14} />
                                {email}
                            </a>
                        </li>
                    )}
                    {items.map((m) =>
                        m.href ? (
                            <li key={m.id}>
                                <SmartLink href={m.href} newTab={m.new_tab} className="inline-flex min-h-9 items-center hover:text-white">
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
