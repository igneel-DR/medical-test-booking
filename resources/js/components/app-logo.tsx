import { MicroscopeIcon } from 'lucide-react';
import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex items-center gap-3">
                <MicroscopeIcon className="h-8 w-8 text-primary transition-transform hover:scale-110" />
                <h1 className="text-2xl font-bold text-primary tracking-tight">MediTest</h1>
            </div>
            {/* <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-none font-semibold">Laravel Starter Kit</span>
            </div> */}
        </>
    );
}
