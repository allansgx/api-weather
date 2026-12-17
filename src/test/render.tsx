import type { ReactElement } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { FavoritesProvider } from '@/features/favorites/FavoritesContext'
import { LocationProvider } from '@/features/location/LocationContext'
import { PreferencesProvider } from '@/features/preferences/PreferencesContext'

/** Renderiza com todos os providers do app (sem retry nas requisições) */
export function renderWithProviders(ui: ReactElement) {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

    return render(
        <QueryClientProvider client={queryClient}>
            <PreferencesProvider>
                <FavoritesProvider>
                    <LocationProvider>{ui}</LocationProvider>
                </FavoritesProvider>
            </PreferencesProvider>
        </QueryClientProvider>,
    )
}
