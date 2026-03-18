'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';

interface WalletButtonProps {
    className?: string;
}

export function WalletButton({ className }: WalletButtonProps = {}) {
    return (
        <div className={className}>
            <ConnectButton />
        </div>
    );
}
