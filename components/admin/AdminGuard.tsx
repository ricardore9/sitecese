'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutos em milissegundos

export default function AdminGuard({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem('cese_admin_token');
            const lastActivity = localStorage.getItem('cese_admin_last_activity');
            const now = Date.now();

            // 1. Verifica se não tem token ou se ficou inativo por mais de 30 min
            if (!token || (lastActivity && now - parseInt(lastActivity) > INACTIVITY_TIMEOUT)) {
                logout();
                return;
            }

            // 2. Verifica se o token JWT está expirado (backend envia validade)
            try {
                const parts = token.split('.');
                if (parts.length === 3) {
                    const payload = JSON.parse(atob(parts[1]));
                    if (payload.exp && payload.exp * 1000 < now) {
                        logout();
                        return;
                    }
                } else {
                    // Formato antigo ou inválido
                    logout();
                    return;
                }
            } catch (e) {
                // Token inválido/malformado
                logout();
                return;
            }

            // Se tudo estiver ok, atualiza a atividade e autoriza
            localStorage.setItem('cese_admin_last_activity', now.toString());
            setAuthorized(true);
        };

        const logout = () => {
            localStorage.removeItem('cese_admin_token');
            localStorage.removeItem('cese_admin_last_activity');
            localStorage.removeItem('cese_admin_user');
            setAuthorized(false);
            window.location.replace('/novo/admin/login');
        };

        checkAuth();

        // Listeners para renovar a atividade
        const updateActivity = () => {
            if (authorized) {
                localStorage.setItem('cese_admin_last_activity', Date.now().toString());
            }
        };

        // Verifica expiração a cada minuto
        const interval = setInterval(checkAuth, 60000);

        window.addEventListener('mousemove', updateActivity);
        window.addEventListener('keydown', updateActivity);
        window.addEventListener('click', updateActivity);

        return () => {
            clearInterval(interval);
            window.removeEventListener('mousemove', updateActivity);
            window.removeEventListener('keydown', updateActivity);
            window.removeEventListener('click', updateActivity);
        };
    }, [router, authorized]);

    if (!authorized) {
        return null;
    }

    return <>{children}</>;
}
