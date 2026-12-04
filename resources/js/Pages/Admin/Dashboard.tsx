import AdminLayout from '@/Layouts/AdminLayout';

export default function Dashboard({ stats }: { stats: { label: string; value: number }[] }) {
    return (
        <AdminLayout title="Dashboard">
            <ul className="grid gap-4 sm:grid-cols-3">
                {stats.map((s) => (
                    <li key={s.label} className="card p-5">
                        <p className="text-sm text-m">{s.label}</p>
                        <p className="mt-1 font-serif text-3xl font-semibold text-d">{s.value}</p>
                    </li>
                ))}
            </ul>
        </AdminLayout>
    );
}
