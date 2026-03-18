
import React, { useState } from 'react'
import { useAccount, useWriteContract, usePublicClient } from 'wagmi'
import { AlertTriangle, Info, Shield, TrendingUp, CheckCircle2, ExternalLink } from 'lucide-react'
import MarketABI from '@/app/abi/SimpleMarketV3.json'

const SOMNIA_EXPLORER = 'https://explorer.somnia.network'

interface BetPanelProps {
  marketId: number
  onBetPlaced?: () => void
  marketAddress?: string
  stakeType?: 'principal-protected' | 'full-risk'
}

const BetPanel: React.FC<BetPanelProps> = ({ marketId, onBetPlaced, marketAddress, stakeType = 'full-risk' }) => {
  const { address, isConnected } = useAccount()
  const [side, setSide] = useState<'YES' | 'NO'>('YES')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [txHash, setTxHash] = useState<string | null>(null)

  // Validate market address
  if (!marketAddress) {
    return (
      <div className="p-6 bg-red-50 rounded-2xl border border-red-200 text-center">
        <AlertTriangle size={24} className="text-red-500 mx-auto mb-2" />
        <p className="text-sm font-medium text-red-600">Market contract address not found</p>
        <p className="text-xs text-red-500 mt-1">Unable to load betting panel</p>
      </div>
    )
  }

  const marketAddr = marketAddress as `0x${string}`
  const publicClient = usePublicClient()

  const { writeContractAsync } = useWriteContract()

  const handlePlaceBet = async () => {
    setError(null)
    setSuccess(null)
    setTxHash(null)
    setLoading(true)
    try {
      if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
        throw new Error('Please enter a valid amount')
      }

      if (!publicClient) {
        throw new Error('RPC connection not available')
      }

      const value = BigInt(Math.floor(Number(amount) * 1e18))
      const functionName = side === 'YES' ? 'betYes' : 'betNo'

      console.log('📤 Sending bet transaction...', {
        functionName,
        amount: Number(amount),
        marketAddress: marketAddr
      })

      let hash: `0x${string}` | undefined
      try {
        hash = await writeContractAsync({
          address: marketAddr,
          abi: MarketABI,
          functionName: functionName as any,
          value,
        })
      } catch (sendError: any) {
        console.error('❌ Transaction failed to send:', sendError)
        throw new Error(sendError.message || 'Failed to send transaction to network')
      }

      if (!hash || !hash.startsWith('0x')) {
        throw new Error('Invalid transaction hash received')
      }

      console.log('✅ Transaction sent with hash:', hash)
      setTxHash(hash)

      // Wait for transaction confirmation
      let isConfirmed = false
      let confirmError: Error | null = null
      
      try {
        console.log('⏳ Waiting for confirmation (may take 10-60 seconds)...')
        const receipt = await publicClient.waitForTransactionReceipt({
          hash,
          confirmations: 2,
          timeout: 60_000, // 60 second timeout
        })

        console.log('📦 Transaction receipt:', receipt.status)
        
        if (receipt.status === 'success') {
          isConfirmed = true
          console.log('✓ Transaction confirmed on-chain!')
          setSuccess(`✓ Bet placed successfully! Transaction confirmed.`)
          setAmount('')
          
          // Call the callback after successful confirmation
          if (onBetPlaced) {
            setTimeout(() => {
              console.log('🔄 Refreshing market data...')
              onBetPlaced()
            }, 1000)
          }
        } else if (receipt.status === 'reverted') {
          throw new Error('Transaction reverted on-chain. Insufficient balance or market closed?')
        }
      } catch (confirmError: any) {
        console.warn('⚠️ Confirmation check failed:', confirmError.message)
        // Still show the hash even if confirmation check fails
        setTxHash(hash)
        // Mark as "submitted" so UI shows the special pending message
        setError(
          `[SUBMITTED] Transaction submitted and pending confirmation. ` +
          `Hash: ${hash.slice(0, 12)}...${hash.slice(-8)} - ` +
          `Check after 30-60 seconds on explorer. ` +
          `The network may be slow, but your transaction is in progress.`
        )
        // Still call onBetPlaced to refresh dashboard
        if (onBetPlaced) {
          setTimeout(() => {
            console.log('🔄 Refreshing market data (even though confirmation pending)...')
            onBetPlaced()
          }, 2000)
        }
      }
    } catch (e: any) {
      const errorMsg = e.message || 'Failed to place bet'
      console.error('❌ Bet placement error:', errorMsg)
      
      const isRejection =
        errorMsg.toLowerCase().includes('reject') ||
        errorMsg.toLowerCase().includes('denied') ||
        errorMsg.toLowerCase().includes('user') ||
        errorMsg.toLowerCase().includes('signature')
      
      setError(
        isRejection 
          ? 'You rejected the transaction in your wallet.'
          : errorMsg
      )
    } finally {
      setLoading(false)
    }
  }

  if (!isConnected) {
    return (
      <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200 text-center">
        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
          <Shield size={24} className="text-gray-400" />
        </div>
        <p className="text-sm font-medium text-gray-600">Connect your wallet to place a bet</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Outcome Selection */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
          Choose Your Position
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setSide('YES')}
            disabled={loading}
            className={`p-4 rounded-2xl border-2 transition-all duration-200 text-center ${
              side === 'YES'
                ? 'border-green-500 bg-green-50'
                : 'border-gray-200 hover:border-green-300 bg-white'
            }`}
          >
            <div
              className={`text-2xl font-bold mb-1 ${side === 'YES' ? 'text-green-600' : 'text-gray-400'}`}
            >
              YES
            </div>
            <div className="text-xs font-semibold text-gray-400">It Happens</div>
          </button>
          <button
            onClick={() => setSide('NO')}
            disabled={loading}
            className={`p-4 rounded-2xl border-2 transition-all duration-200 text-center ${
              side === 'NO'
                ? 'border-red-500 bg-red-50'
                : 'border-gray-200 hover:border-red-300 bg-white'
            }`}
          >
            <div
              className={`text-2xl font-bold mb-1 ${side === 'NO' ? 'text-red-600' : 'text-gray-400'}`}
            >
              NO
            </div>
            <div className="text-xs font-semibold text-gray-400">Doesn&apos;t Happen</div>
          </button>
        </div>
      </div>

      {/* Bet Amount */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
          Bet Amount (ETH)
        </label>
        <input
          type="number"
          min="0"
          step="0.001"
          placeholder="0.0"
          className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-black font-medium focus:outline-none focus:border-black transition-colors"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={loading}
        />
      </div>

      {/* Stake Type Info */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
          Market Stake Type
        </label>
        <div className={`p-4 rounded-2xl border-2 ${
          stakeType === 'principal-protected'
            ? 'bg-blue-50 border-blue-200'
            : 'bg-orange-50 border-orange-200'
        }`}>
          <div className="flex items-start gap-3">
            <div className="text-2xl mt-1">
              {stakeType === 'principal-protected' ? '🛡️' : '⚡'}
            </div>
            <div className="flex-1">
              <div className="font-bold text-black mb-1">
                {stakeType === 'principal-protected' ? 'Principal Protected' : 'Full Capital at Risk'}
              </div>
              <p className={`text-xs leading-relaxed ${
                stakeType === 'principal-protected'
                  ? 'text-blue-800'
                  : 'text-orange-800'
              }`}>
                {stakeType === 'principal-protected'
                  ? 'Your principal is always returned. Only the yield is at risk. Win or lose, you get back your original stake plus/minus profits.'
                  : 'Your entire stake is at risk. Lose your stake if wrong, win from the losing pool if right. Maximum returns possible.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="space-y-3">
          <div className="p-4 bg-green-50 rounded-2xl border border-green-200 flex items-start gap-2">
            <CheckCircle2 size={18} className="text-green-600 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-green-700">{success}</p>
              {txHash && (
                <p className="text-xs text-green-600 mt-1 font-mono break-all">Hash: {txHash.slice(0, 10)}...{txHash.slice(-8)}</p>
              )}
            </div>
          </div>
          {txHash && (
            <button
              onClick={() => window.open(`${SOMNIA_EXPLORER}/tx/${txHash}`, '_blank')}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-2xl transition-all flex items-center justify-center gap-2 text-sm"
            >
              <ExternalLink size={16} /> View on Explorer
            </button>
          )}
        </div>
      )}

      {/* Pending Message (when sent but awaiting confirmation) */}
      {error && txHash && error.includes('[SUBMITTED]') && (
        <div className="space-y-3">
          <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200 flex items-start gap-2">
            <CheckCircle2 size={18} className="text-blue-600 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-700">✓ Transaction Submitted</p>
              <p className="text-xs text-blue-600 mt-1">{error.replace('[SUBMITTED] ', '')}</p>
            </div>
          </div>
          {txHash && (
            <button
              onClick={() => window.open(`${SOMNIA_EXPLORER}/tx/${txHash}`, '_blank')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-2xl transition-all flex items-center justify-center gap-2 text-sm"
            >
              <ExternalLink size={16} /> View on Explorer
            </button>
          )}
          <p className="text-xs text-blue-600 text-center mt-2">
            💡 Your bet has been submitted! Check the explorer or wait 30-60 seconds for confirmation.
          </p>
        </div>
      )}

      {/* Error Message (actual errors, not submitted) */}
      {error && !error.includes('[SUBMITTED]') && (
        <div className="p-4 bg-red-50 rounded-2xl border border-red-200 flex items-start gap-2">
          <AlertTriangle size={18} className="text-red-500 mt-0.5 shrink-0" />
          <p className="text-sm font-medium text-red-600">{error}</p>
        </div>
      )}

      {/* Place Bet Button */}
      <button
        onClick={handlePlaceBet}
        disabled={loading || !amount || !isConnected}
        className="w-full bg-black text-[#CFFF04] font-bold py-4 rounded-2xl uppercase tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg"
      >
        {loading ? 'Processing...' : `Place ${amount ? `${amount} ETH` : ''} Bet`}
      </button>

      {/* Disclaimer */}
      <p className="text-xs text-gray-400 text-center">
        Once submitted, your bet cannot be canceled. Confirm all details.
      </p>
    </div>
  )
}

export default BetPanel

