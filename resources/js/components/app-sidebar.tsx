import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { SharedData, userRoleType, type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { BookOpen, Folder, HomeIcon, CalendarIcon, FileTextIcon, MicroscopeIcon, UserIcon } from 'lucide-react';
import AppLogo from './app-logo';


const mainNavItems: Record<userRoleType, NavItem[]> = {
    client: [
        { title: 'Dashboard', href: '/client/dashboard',icon: HomeIcon },
        { title: 'Book Test', href: '/client/book-test',icon: CalendarIcon },
        { title: 'Test Results', href: '/client/results',icon: FileTextIcon },
    ],

    admin: [
        { title: 'Dashboard', href: '/admin/dashboard', icon: HomeIcon },
        { title: 'Manage Users', href: '/admin/users', icon: UserIcon },
        { title: 'Manage Labs', href: '/admin/labs', icon: MicroscopeIcon },
    ],

    lab_owner: [
        { title: 'Dashboard', href: '/lab/dashboard', icon: HomeIcon },
        { title: 'appointments', href: '/lab/Appointments', icon: CalendarIcon },
        { title: 'results', href: '/lab/results', icon: FileTextIcon },
    ],
};

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: Folder,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const auth  = usePage<SharedData>().props.auth;  
    const userRole = auth.user.role as userRoleType;
    const navItems = mainNavItems[userRole] || mainNavItems.client;
    
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={navItems[0].href} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={navItems} />
            </SidebarContent>

            <SidebarFooter>
                {/* <NavFooter items={footerNavItems} className="mt-auto" /> */}
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
