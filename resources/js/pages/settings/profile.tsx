import { type BreadcrumbItem, type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import { ChangeEvent, FormEventHandler, useRef, useState } from 'react';

import DeleteUser from '@/components/delete-user';
import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import SettingsLayout from '@/layouts/settings/layout';
import MainLayout from '@/layouts/main-layout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { Trash } from 'lucide-react';

interface ProfileForm {
    name: string;
    email: string;
}

export default function Profile({ mustVerifyEmail, status }: { mustVerifyEmail: boolean; status?: string }) {
    const { auth } = usePage<SharedData>().props;
    const getInitials = useInitials();
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const photoInputRef = useRef<HTMLInputElement>(null);

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm<Required<ProfileForm>>({
        name: auth.user.name,
        email: auth.user.email,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        patch(route('profile.update'), {
            preserveScroll: true,
        });
    };

    function selectNewPhoto() {
        photoInputRef.current?.click();
    }

    function updatePhotoPreview(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            setPhotoPreview(e.target?.result as string);
        };

        reader.readAsDataURL(file);
    }

    function deletePhoto() {
        router.delete(route('profile-photo.destroy'), {
            preserveScroll: true,
            onSuccess: () => {
                setPhotoPreview(null);
                if (photoInputRef.current) {
                    photoInputRef.current.value = '';
                }
            }
        });
    }

    function uploadPhoto() {
        if (!photoInputRef.current?.files?.length) return;
        
        const form = new FormData();
        form.append('photo', photoInputRef.current.files[0]);

        router.post(route('profile-photo.store'), form, {
            preserveScroll: true,
            onSuccess: () => {
                setPhotoPreview(null);
                if (photoInputRef.current) {
                    photoInputRef.current.value = '';
                }
            }
        });
    }

    return (
        <MainLayout>
            <Head title="Profile settings" />

            <SettingsLayout>
                <div className="space-y-6">
                    <HeadingSmall title="Profile information" description="Update your profile information and email address" />

                    {/* Profile Photo */}
                    <div className="grid gap-2">
                        <Label>Profile Photo</Label>
                        <div className="mt-2 flex items-center gap-x-3">
                            <Avatar className="h-16 w-16 overflow-hidden rounded-full">
                                {photoPreview ? (
                                    <AvatarImage src={photoPreview} alt={auth.user.name} />
                                ) : auth.user.profile_photo ? (
                                    <AvatarImage src={`/storage/${auth.user.profile_photo}`} alt={auth.user.name} />
                                ) : (
                                    <AvatarFallback className="rounded-full bg-neutral-200 text-black text-lg dark:bg-neutral-700 dark:text-white">
                                        {getInitials(auth.user.name)}
                                    </AvatarFallback>
                                )}
                            </Avatar>
                            
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={selectNewPhoto}
                            >
                                Select A New Photo
                            </Button>
                            
                            {(auth.user.profile_photo || photoPreview) && (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    onClick={photoPreview ? () => setPhotoPreview(null) : deletePhoto}
                                >
                                    <Trash className="h-4 w-4 mr-1" />
                                    Remove Photo
                                </Button>
                            )}
                        </div>

                        <input
                            type="file"
                            className="hidden"
                            ref={photoInputRef}
                            onChange={updatePhotoPreview}
                            accept="image/*"
                        />

                        {photoPreview && (
                            <Button
                                type="button"
                                variant="default"
                                size="sm"
                                className="mt-2 w-fit"
                                onClick={uploadPhoto}
                            >
                                Upload Photo
                            </Button>
                        )}
                    </div>

                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Name</Label>

                            <Input
                                id="name"
                                className="mt-1 block w-full"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                required
                                autoComplete="name"
                                placeholder="Full name"
                            />

                            <InputError className="mt-2" message={errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">Email address</Label>

                            <Input
                                id="email"
                                type="email"
                                className="mt-1 block w-full"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                required
                                autoComplete="username"
                                placeholder="Email address"
                            />

                            <InputError className="mt-2" message={errors.email} />
                        </div>

                        {mustVerifyEmail && auth.user.email_verified_at === null && (
                            <div>
                                <p className="text-muted-foreground -mt-4 text-sm">
                                    Your email address is unverified.{' '}
                                    <Link
                                        href={route('verification.send')}
                                        method="post"
                                        as="button"
                                        className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                                    >
                                        Click here to resend the verification email.
                                    </Link>
                                </p>

                                {status === 'verification-link-sent' && (
                                    <div className="mt-2 text-sm font-medium text-green-600">
                                        A new verification link has been sent to your email address.
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex items-center gap-4">
                            <Button disabled={processing}>Save</Button>

                            <Transition
                                show={recentlySuccessful}
                                enter="transition ease-in-out"
                                enterFrom="opacity-0"
                                leave="transition ease-in-out"
                                leaveTo="opacity-0"
                            >
                                <p className="text-sm text-neutral-600">Saved</p>
                            </Transition>
                        </div>
                    </form>
                </div>

                <DeleteUser />
            </SettingsLayout>
        </MainLayout>
    );
}
