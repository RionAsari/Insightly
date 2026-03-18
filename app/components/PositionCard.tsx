'use client'

import { useState } from 'react'
import { usePublicClient, useWalletClient } from 'wagmi'
import { Lock, Download, AlertTriangle, CheckCircle, Wallet } from 'lucide-react'
import { motion } from 'framer-motion'
import { encodeFunctionData } from 'viem'
import Link from 'next/link'
import { ButtonPrimary } from '@/app/components/Button'
import { UserPosition } from '@/lib/hooks/useUserPositions'
import MarketABI from '@/app/abi/Market.json'

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const } }
}

interface PositionCardProps {
  position: UserPosition
  onUpdatePosition?: () => void // Callback to refetch positions after successful claim
}

export function PositionCard({ position, onUpdatePosition }: PositionCardProps) {
  const [step, setStep] = useState<'idle' | 'confirming' | 'claiming' | 'done' | 'error'>('idle')
  const [txHash, setTxHash] = useState('')
  const [error, setError] = useState('')

  const publicClient = usePublicClient()
  const { data: walletClient } = useWalletClient()

  const isWinner = position.resolvedOutcome === position.side
  const canClaim = position.status === 'resolved' && isWinner && !position.claimed

  async function handleClaim() {
    if (!walletClient || !publicClient) {
      setError('Wallet not connected')
      setStep('error')
      return
    }

    setError('')
    setStep('confirming')

    try {
      // Encode claim function call
      const claimData = encodeFunctionData({
        abi: MarketABI as any,
        functionName: 'claimWinnings',
        args: [],
      })

      setStep('claiming')

      // Send transaction via wallet
      const hash = await walletClient.sendTransaction({
        to: position.marketAddress as `0x${string}`,
        data: claimData,
      })

      setTxHash(hash)

      // Wait for transaction confirmation
      const receipt = await publicClient.waitForTransactionReceipt({
        hash,
        confirmations: 2,
      })

      if (receipt.status === 'success') {
        setStep('done')
        // Trigger refetch after successful claim
        if (onUpdatePosition) {
          setTimeout(onUpdatePosition, 1500)
        }
      } else {
        throw new Error('Transaction reverted')
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Transaction failed'
      console.error('Claim error:', err)
      setError(errorMsg)
      setStep('error')
    }
  }

  return (
    <motion.div
      variants={fadeInUp}
      className="bg-white dark:bg-card-dark rounded-[24px] border border-gray-200 dark:border-border shadow-lg overflow-hidden h-full flex flex-col hover:shadow-xl transition-shadow duration-300"
    >
      {/* Header */}
      <div className="border-b border-gray-100 dark:border-border p-6 flex flex-col md:flex-row justify-between items-start gap-4">
        <div className="flex-1">
          <Link href={`/markets/${position.marketId}`} className="inline-block group focus:outline-none">
            <h2 className="text-lg md:text-xl font-bold text-black dark:text-white mb-3 group-hover:text-primary transition-colors line-clamp-2">
              {position.question}
            </h2>
          </Link>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-xs font-bold text-black dark:text-white flex items-center gap-1.5 px-3 py-1 bg-gray-100 dark:bg-card-dark rounded-md whitespace-nowrap">
              <Wallet size={12} className="text-gray-500" /> Position
            </span>
            <span className="text-xs font-mono text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-black border border-gray-200 dark:border-border px-2 py-1 rounded truncate max-w-[150px] sm:max-w-xs">
              {position.marketAddress.slice(0, 6)}...{position.marketAddress.slice(-4)}
            </span>
          </div>
          <p className="text-xs font-medium text-gray-400">
            {new Date(position.timestamp).toLocaleDateString()} at {new Date(position.timestamp).toLocaleTimeString()}
          </p>
        </div>
        <div
          className={`px-5 py-3 rounded-xl text-lg font-bold border-2 shrink-0 self-start md:self-center text-center w-full md:w-auto font-display ${
            position.side === 'YES'
              ? 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20'
              : 'bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/20'
          }`}
        >
          {position.side}
        </div>
      </div>

      {/* Status Banner */}
      <div className="bg-gray-50 dark:bg-black border-b border-gray-200 dark:border-border px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Position Status</div>
          <div
            className={`text-sm font-bold flex items-center gap-2 ${
              position.status === 'active'
                ? 'text-black dark:text-white'
                : isWinner
                  ? 'text-[#10B981]'
                  : 'text-[#EF4444]'
            }`}
          >
            {position.status === 'active' && <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>}
            {position.status === 'active'
              ? 'Active'
              : position.status === 'resolved'
                ? isWinner
                  ? 'Won'
                  : 'Lost'
                : 'Claimed'}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Amount</div>
          <div className="text-sm font-mono font-bold text-black dark:text-white border border-gray-200 dark:border-border bg-white dark:bg-card-dark px-3 py-1 rounded">
            {position.amount} STT
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="p-6 bg-gray-50 dark:bg-black/50 space-y-4 flex-1 flex flex-col">
        {position.status === 'resolved' && (
          <div className="bg-white dark:bg-card-dark rounded-lg border border-gray-200 dark:border-border p-4">
            <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Market Resolved</div>
            <div className={`text-sm font-bold ${isWinner ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
              {position.resolvedOutcome === 'YES' ? 'Market resolved: YES' : 'Market resolved: NO'}
            </div>
          </div>
        )}

        {/* Action Area */}
        <div className="pt-4 border-t border-gray-200 dark:border-border mt-auto">
          {step === 'idle' && (
            <div className="space-y-3">
              {position.status === 'active' && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 flex items-start gap-3">
                  <Wallet size={16} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-blue-900 dark:text-blue-200 mb-1">Position Active</h4>
                    <p className="text-xs font-medium text-blue-800 dark:text-blue-300 leading-relaxed">
                      Your position is locked in the market. Await resolution to claim your winnings if your prediction is correct.
                    </p>
                  </div>
                </div>
              )}

              {position.status === 'resolved' && isWinner && !position.claimed && (
                <div className="animate-in fade-in duration-300">
                  <div className="mb-4 bg-primary/20 border border-primary/50 rounded-lg p-3 flex items-center gap-2">
                    <CheckCircle size={18} className="text-[#8B9902] shrink-0" />
                    <span className="text-xs font-bold text-[#8B9902]">Your prediction was correct! Claim your winnings now.</span>
                  </div>
                  {canClaim && (
                    <ButtonPrimary
                      className="w-full !py-3 text-sm tracking-widest font-bold flex items-center justify-center gap-2 shadow-lg"
                      onClick={handleClaim}
                    >
                      <Download size={16} /> Claim Winnings
                    </ButtonPrimary>
                  )}
                </div>
              )}

              {position.status === 'resolved' && !isWinner && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
                  <AlertTriangle size={16} className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-red-900 dark:text-red-200 mb-1">Position Lost</h4>
                    <p className="text-xs font-medium text-red-800 dark:text-red-300 leading-relaxed">
                      Market resolved against your prediction. Your stake was not returned.
                    </p>
                  </div>
                </div>
              )}

              {position.status === 'resolved' && position.claimed && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex items-start gap-3">
                  <CheckCircle size={16} className="text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-green-900 dark:text-green-200 mb-1">Winnings Claimed</h4>
                    <p className="text-xs font-medium text-green-800 dark:text-green-300">
                      You have successfully claimed your winnings.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 'confirming' && (
            <div className="text-center py-4 animate-in fade-in duration-300">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Wallet size={18} className="text-black dark:text-white" />
              </div>
              <h3 className="text-sm font-bold text-black dark:text-white mb-1">Waiting for Confirmation</h3>
              <p className="text-xs font-medium text-gray-500">Please confirm the transaction in your wallet</p>
            </div>
          )}

          {step === 'claiming' && (
            <div className="text-center py-4 animate-in fade-in duration-300">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3 relative">
                <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
                <Download size={18} className="text-black dark:text-white" />
              </div>
              <h3 className="text-sm font-bold text-black dark:text-white mb-1">Claiming Winnings...</h3>
              <p className="text-xs font-medium text-gray-500">Processing transaction</p>
            </div>
          )}

          {step === 'done' && (
            <div className="text-center py-3 animate-in zoom-in-95 duration-400">
              <div className="w-12 h-12 bg-black dark:bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                <CheckCircle size={24} className="text-primary" />
              </div>
              <h3 className="text-sm font-bold text-black dark:text-white mb-1">Success!</h3>
              <p className="text-xs font-medium text-gray-500 mb-3">Winnings claimed</p>
              {txHash && (
                <button
                  onClick={() => {
                    window.open(`https://dream.explorer.somnia.network/?search=${txHash}`, '_blank')
                  }}
                  className="w-full bg-white dark:bg-card-dark border border-gray-200 dark:border-border hover:bg-gray-50 dark:hover:bg-black text-black dark:text-white font-bold py-2 px-3 rounded transition-all text-xs uppercase tracking-widest"
                >
                  View Transaction
                </button>
              )}
            </div>
          )}

          {step === 'error' && error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 rounded-lg flex items-start gap-2">
              <AlertTriangle size={16} className="text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-xs font-bold text-red-800 dark:text-red-200 mb-1">Error</p>
                <p className="text-xs font-medium text-red-700 dark:text-red-300 break-words">{error}</p>
              </div>
              <button
                onClick={() => setStep('idle')}
                className="text-xs font-bold text-red-800 dark:text-red-200 hover:underline shrink-0"
              >
                Retry
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
