import AdminLayout from '@/Layouts/AdminLayout';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }: { mustVerifyEmail: boolean; status?: string }) {
    return (
        <AdminLayout title="Profil saya">
            <div className="card p-4 sm:p-8">
                <UpdateProfileInformationForm mustVerifyEmail={mustVerifyEmail} status={status} className="max-w-xl" />
            </div>
            <div className="card p-4 sm:p-8">
                <UpdatePasswordForm className="max-w-xl" />
            </div>
            <div className="card p-4 sm:p-8">
                <DeleteUserForm className="max-w-xl" />
            </div>
        </AdminLayout>
    );
}
