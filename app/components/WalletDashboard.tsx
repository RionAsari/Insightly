'use client'

import { ConnectWalletButton } from './ConnectWalletButton'
import { WalletInfo } from './WalletInfo'

/**
 * Example dashboard showing complete wallet integration
 * Shows how to use ConnectWalletButton and WalletInfo components
 */
export function WalletDashboard() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Somnia Wallet Integration
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Connect your MetaMask or WalletConnect wallet to Somnia Testnet
          </p>
        </div>

        {/* Wallet Connect Section */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Connect Wallet
          </h2>
          <div className="flex justify-center">
            <ConnectWalletButton />
          </div>
        </div>

        {/* Wallet Info Section */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Wallet Details
          </h2>
          <WalletInfo />
        </div>

        {/* Instructions */}
        <div className="mt-12 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-4">
            📖 Getting Started
          </h3>
          <ol className="space-y-3 text-sm text-blue-800 dark:text-blue-200">
            <li className="flex gap-3">
              <span className="font-bold flex-shrink-0">1.</span>
              <span>Install MetaMask extension or use WalletConnect with any wallet</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold flex-shrink-0">2.</span>
              <span>Click "Connect Wallet" and select your preferred wallet provider</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold flex-shrink-0">3.</span>
              <span>Approve the connection in your wallet</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold flex-shrink-0">4.</span>
              <span>Automatically switch to Somnia Testnet (or click "Switch" button)</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold flex-shrink-0">5.</span>
              <span>Get test tokens from the faucet: https://faucet.somnia.network</span>
            </li>
          </ol>
        </div>

        {/* Support Info */}
        <div className="mt-8 bg-gray-100 dark:bg-gray-800 rounded-lg p-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Need help? Check out the Somnia documentation:
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="https://docs.somnia.network"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded font-medium transition"
            >
              Documentation
            </a>
            <a
              href="https://faucet.somnia.network"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded font-medium transition"
            >
              Test Faucet
            </a>
            <a
              href="https://explorer.somnia.network"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded font-medium transition"
            >
              Block Explorer
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
