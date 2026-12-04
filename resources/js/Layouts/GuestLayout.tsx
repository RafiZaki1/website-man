import SiteLogo from '@/Components/Site/SiteLogo';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-screen flex-col items-center bg-t px-4 pt-10 sm:justify-center sm:pt-0">
            <SiteLogo />
            <main className="card mt-6 w-full max-w-md p-6 shadow-sm">{children}</main>
        </div>
    );
}
