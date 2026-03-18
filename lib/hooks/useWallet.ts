'use client'

// DEPRECATED - These hooks are no longer used
// The project has been migrated from Wagmi to Starknet React
// See app/components/WalletButton.tsx for Starknet wallet integration

// Stub functions for backwards compatibility
export function useWalletStatus() {
  return {
    address: undefined,
    isConnected: false,
    status: 'disconnected',
    chainId: 0,
    isSomniaChain: false,
  }
}

export function useWalletBalance() {
  return {
    balance: undefined,
    formatted: undefined,
    symbol: '',
    decimals: 18,
    isLoading: false,
    error: null,
    isConnected: false,
  }
}

export function useSwitchToSomnia() {
  return {
    switchToSomnia: () => {},
    isPending: false,
  }
}

export function useAutoSwitchToSomnia() {
  // No-op - deprecated
}

export function useWalletConnect() {
  return {
    open: () => {},
    isOpen: false,
  }
}

export function useFormatAddress(address?: string) {
  return address ? `${address.slice(0, 6)}...${address.slice(-4)}` : ''
}

export function useWalletDetection() {
  return {
    metaMaskInstalled: false,
    metaMaskAvailable: false,
    walletConnectAvailable: false,
  }
}
