import { createWeb3Modal, defaultWagmiConfig } from '@web3modal/wagmi/react';
import { WagmiProvider } from 'wagmi';
import { arbitrum, mainnet, polygon, base } from 'wagmi/chains';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

// 1. Get projectId at https://cloud.walletconnect.com
const projectId = 'e7a5b0be2541-placeholder';

// 2. Create wagmiConfig
const metadata = {
    name: 'GLITCH: Neon Underworld',
    description: 'Web3 Stealth Roguelite',
    url: 'https://glitch.game',
    icons: ['https://avatars.githubusercontent.com/u/37784886']
};

const chains = [mainnet, arbitrum, polygon, base] as const;
const config = defaultWagmiConfig({
    chains,
    projectId,
    metadata,
});

// 3. Create modal (ensure singleton for HMR)
if (!(window as any).Web3ModalInitialized) {
    createWeb3Modal({
        wagmiConfig: config,
        projectId,
        enableAnalytics: true,
    });
    (window as any).Web3ModalInitialized = true;
}

const queryClient = new QueryClient();

export const Web3Provider = ({ children }: { children: React.ReactNode }) => {
    return (
        <WagmiProvider config={config}>
            <QueryClientProvider client={queryClient}>
                {children}
            </QueryClientProvider>
        </WagmiProvider>
    );
};
