// import React from 'react';
// import { AppLayout } from '../components/layout/AppLayout';
// import { Card } from '../components/ui/Card';
// import { Button } from '../components/ui/Button';

// export function ProfilePage() {
//   return (
//     <AppLayout
//       pageTitle="Profile"
//       breadcrumb="ELVIS / Profile"
//       actions={<Button variant="secondary">Edit</Button>}
//     >
//       <div className="max-w-3xl space-y-4">
//         <Card>
//           <div className="flex items-center gap-4">
//             <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-brand-500 to-emerald-400 text-base font-semibold text-white">
//               JD
//             </span>
//             <div>
//               <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
//                 Jane Doe
//               </p>
//               <p className="text-xs text-slate-500">Sales Manager</p>
//             </div>
//           </div>
//         </Card>
//         <Card>
//           <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
//             Account details
//           </h2>
//           <dl className="grid gap-4 text-xs text-slate-500 sm:grid-cols-2">
//             <div>
//               <dt className="font-medium text-slate-600 dark:text-slate-300">
//                 Email
//               </dt>
//               <dd className="mt-1 text-sm text-slate-900 dark:text-slate-50">
//                 jane.doe@company.com
//               </dd>
//             </div>
//             <div>
//               <dt className="font-medium text-slate-600 dark:text-slate-300">
//                 Role
//               </dt>
//               <dd className="mt-1 text-sm text-slate-900 dark:text-slate-50">
//                 Sales Manager
//               </dd>
//             </div>
//           </dl>
//         </Card>
//       </div>
//     </AppLayout>
//   );
// }

// for profile updation code 
// import React, { useEffect, useState } from 'react';
// import { AppLayout } from '../components/layout/AppLayout';
// import { Card } from '../components/ui/Card';
// import { Button } from '../components/ui/Button';
// import { profileAPI } from '../services/api';

// type UserProfile = {
//   user_id: number;
//   username: string;
//   email: string;
//   role: string;
// };

// export function ProfilePage() {
//   const [profile, setProfile] = useState<UserProfile | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     loadProfile();
//   }, []);

//   const loadProfile = async () => {
//     try {
//       setLoading(true);
//       setError(null);
//       const response = await profileAPI.getMyProfile();
//       setProfile(response.data);
//     } catch (err: any) {
//       console.error('Failed to load profile:', err);
//       setError(err?.response?.data?.detail || 'Failed to load profile');
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (loading) {
//     return (
//       <AppLayout
//         pageTitle="Profile"
//         breadcrumb="ELVIS / Profile"
//         actions={<Button variant="secondary">Edit</Button>}
//       >
//         <div className="max-w-3xl">
//           <p className="p-6 text-sm text-slate-500">Loading profile...</p>
//         </div>
//       </AppLayout>
//     );
//   }

//   if (error) {
//     return (
//       <AppLayout
//         pageTitle="Profile"
//         breadcrumb="ELVIS / Profile"
//         actions={<Button variant="secondary">Edit</Button>}
//       >
//         <div className="max-w-3xl">
//           <p className="p-6 text-sm text-rose-500">{error}</p>
//         </div>
//       </AppLayout>
//     );
//   }

//   if (!profile) {
//     return null;
//   }

//   // Get initials for avatar
//   const initials = profile.username
//     .split(' ')
//     .map((n) => n[0])
//     .join('')
//     .toUpperCase()
//     .slice(0, 2);

//   return (
//     <AppLayout
//       pageTitle="Profile"
//       breadcrumb="ELVIS / Profile"
//       actions={<Button variant="secondary">Edit</Button>}
//     >
//       <div className="max-w-3xl space-y-4">
//         <Card>
//           <div className="flex items-center gap-4">
//             <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-brand-500 to-emerald-400 text-base font-semibold text-white">
//               {initials}
//             </span>
//             <div>
//               <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
//                 {profile.username}
//               </p>
//               <p className="text-xs text-slate-500">{profile.role}</p>
//             </div>
//           </div>
//         </Card>
//         <Card>
//           <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
//             Account details
//           </h2>
//           <dl className="grid gap-4 text-xs text-slate-500 sm:grid-cols-2">
//             <div>
//               <dt className="font-medium text-slate-600 dark:text-slate-300">
//                 Email
//               </dt>
//               <dd className="mt-1 text-sm text-slate-900 dark:text-slate-50">
//                 <a 
//                   href={`mailto:${profile.email}`}
//                   className="text-blue-600 hover:underline dark:text-blue-400"
//                 >
//                   {profile.email}
//                 </a>
//               </dd>
//             </div>
//             <div>
//               <dt className="font-medium text-slate-600 dark:text-slate-300">
//                 Role
//               </dt>
//               <dd className="mt-1 text-sm text-slate-900 dark:text-slate-50">
//                 {profile.role}
//               </dd>
//             </div>
//             <div>
//               <dt className="font-medium text-slate-600 dark:text-slate-300">
//                 User ID
//               </dt>
//               <dd className="mt-1 text-sm text-slate-900 dark:text-slate-50">
//                 #{profile.user_id}
//               </dd>
//             </div>
//           </dl>
//         </Card>
//       </div>
//     </AppLayout>
//   );
// }

// for profile updation code and editing the profile
import React, { useEffect, useState } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { profileAPI } from '../services/api';

type UserProfile = {
  user_id: number;
  username: string;
  email: string;
  role: string;
};

export function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    username: '',
    email: '',
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await profileAPI.getMyProfile();
      setProfile(response.data);
      setFormData({
        username: response.data.username,
        email: response.data.email,
      });
    } catch (err: any) {
      console.error('Failed to load profile:', err);
      setError(err?.response?.data?.detail || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form to original values
    if (profile) {
      setFormData({
        username: profile.username,
        email: profile.email,
      });
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      
      const response = await profileAPI.updateMyProfile(formData);
      setProfile(response.data.profile);
      setIsEditing(false);
      
      // Show success message briefly
      setError('Profile updated successfully!');
      setTimeout(() => setError(null), 3000);
    } catch (err: any) {
      console.error('Failed to update profile:', err);
      setError(err?.response?.data?.detail || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  if (loading) {
    return (
      <AppLayout
        pageTitle="Profile"
        breadcrumb="ELVIS / Profile"
        actions={<Button variant="secondary">Edit</Button>}
      >
        <div className="max-w-3xl">
          <p className="p-6 text-sm text-slate-500">Loading profile...</p>
        </div>
      </AppLayout>
    );
  }

  if (error && !profile) {
    return (
      <AppLayout
        pageTitle="Profile"
        breadcrumb="ELVIS / Profile"
        actions={<Button variant="secondary">Edit</Button>}
      >
        <div className="max-w-3xl">
          <p className="p-6 text-sm text-rose-500">{error}</p>
        </div>
      </AppLayout>
    );
  }

  if (!profile) {
    return null;
  }

  // Get initials for avatar
  const initials = profile.username
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <AppLayout
      pageTitle="Profile"
      breadcrumb="ELVIS / Profile"
      actions={
        isEditing ? (
          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleCancel} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save changes'}
            </Button>
          </div>
        ) : (
          <Button variant="secondary" onClick={handleEdit}>
            Edit
          </Button>
        )
      }
    >
      <div className="max-w-3xl space-y-4">
        {error && (
          <div
            className={`rounded-lg p-4 text-sm ${
              error.includes('success')
                ? 'bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                : 'bg-rose-50 text-rose-800 dark:bg-rose-900/20 dark:text-rose-300'
            }`}
          >
            {error}
          </div>
        )}

        <Card>
          <div className="flex items-center gap-4">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-brand-500 to-emerald-400 text-base font-semibold text-white">
              {initials}
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                {profile.username}
              </p>
              <p className="text-xs text-slate-500">{profile.role}</p>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
            Account details
          </h2>

          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Name
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => handleChange('username', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Role
                </label>
                <input
                  type="text"
                  value={profile.role}
                  disabled
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>
          ) : (
            <dl className="grid gap-4 text-xs text-slate-500 sm:grid-cols-2">
              <div>
                <dt className="font-medium text-slate-600 dark:text-slate-300">
                  Email
                </dt>
                <dd className="mt-1 text-sm text-slate-900 dark:text-slate-50">
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {profile.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-600 dark:text-slate-300">
                  Role
                </dt>
                <dd className="mt-1 text-sm text-slate-900 dark:text-slate-50">
                  {profile.role}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-600 dark:text-slate-300">
                  User ID
                </dt>
                <dd className="mt-1 text-sm text-slate-900 dark:text-slate-50">
                  #{profile.user_id}
                </dd>
              </div>
            </dl>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}
