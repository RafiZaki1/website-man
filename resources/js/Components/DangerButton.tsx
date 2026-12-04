import { ButtonHTMLAttributes } from 'react';

/** Destructive action. Red is the only colour outside the theme tokens, reserved for irreversible actions. */
export default function DangerButton({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
    return <button {...props} className={`btn bg-red-700 text-white hover:bg-red-800 ${className}`} />;
}
