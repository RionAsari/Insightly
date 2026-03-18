'use client'

// This component has been replaced by WalletButton.tsx which uses Starknet
// Keeping this file for backwards compatibility if needed

import { WalletButton } from './WalletButton'

export function WalletInfo() {
  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <WalletButton />
    </div>
  )
}

