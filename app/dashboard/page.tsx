/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useEffect, useState } from 'react'
import { useAccount } from 'wagmi'
import { Lock, ArrowRight, Wallet, RefreshCw } from 'lucide-react'
import { motion } from 'framer-motion'
import { ButtonDark } from '@/app/components/Button'
import { PositionCard } from '@/app/components/PositionCard'
import { useUserPositions } from '@/lib/hooks/useUserPositions'
import Link from 'next/link'

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const } }
}

const staggerContainerInit = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
}

export default function DashboardPage() {
  const { address, isConnected } = useAccount()
  const [mounted, setMounted] = useState(false)
  const { positions, isLoading, error, refetch } = useUserPositions({
    pollingInterval: 5000, // Auto-refresh every 5 seconds
    enableLocalStorage: true,
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-white dark:bg-background-dark flex items-center justify-center p-4">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="bg-white dark:bg-card-dark p-10 rounded-[32px] max-w-md w-full text-center shadow-xl border border-gray-200 dark:border-border"
        >
          <div className="w-16 h-16 bg-gray-100 dark:bg-black rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock size={28} className="text-black dark:text-white" />
          </div>
          <h2 className="text-2xl font-bold text-black dark:text-white mb-3">Connect Your Wallet</h2>
          <p className="text-gray-600 dark:text-gray-400 font-medium mb-8">
            Connect your wallet to view your market positions and manage your portfolio.
          </p>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Use the wallet button in the top navigation to get started.
          </div>
        </motion.div>
      </div>
    )
  }

  const activePositions = positions.filter((p) => p.status === 'active')
  const completedPositions = positions.filter((p) => p.status !== 'active')

  return (
    <div style={{ backgroundColor: 'var(--color-background-light)' }}>
      {/* Hero Section with Black Background */}
      <div style={{ backgroundColor: '#000000', paddingBottom: '60px', paddingTop: '120px' }}>
        <motion.div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-20"
          variants={staggerContainerInit}
          initial="hidden"
          animate="visible"
        >
          <motion.h1 
            variants={fadeInUp} 
            className="display-font text-6xl md:text-8xl lg:text-[120px] leading-none text-white mb-6 tracking-tight uppercase" 
            style={{ transform: 'scaleY(1.1)', transformOrigin: 'left' }}
          >
            Portfolio Dashboard
          </motion.h1>
          <motion.div variants={fadeInUp} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <p className="text-white text-lg max-w-xl font-medium">
              Track your positions, monitor outcomes, and manage your prediction market portfolio in real-time.
            </p>
            <button
              onClick={() => refetch()}
              disabled={false}
              className="relative overflow-hidden group flex items-center justify-center gap-2 bg-[#CFFF04] text-black font-bold px-8 py-4 text-sm tracking-widest uppercase transition-colors duration-500 hover:bg-white rounded-none whitespace-nowrap shadow-lg"
            >
              <span className="absolute top-full left-0 w-[250%] aspect-square -translate-x-1/2 -translate-y-1/2 bg-white rounded-full scale-0 transition-transform duration-500 ease-out group-hover:scale-100"></span>
              <span className="relative z-10 flex items-center gap-2"><RefreshCw size={16} /> Refresh</span>
            </button>
          </motion.div>
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="bg-black pb-24">
        <motion.div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16"
          variants={staggerContainerInit}
          initial="hidden"
          animate="visible"
        >
        {error && (
          <motion.div variants={fadeInUp} className="mb-6">
            <div className="p-4 bg-red-900/20 border border-red-700 rounded-lg">
              <p className="text-sm font-medium text-red-200">
                {error.message || 'Failed to load positions'}
              </p>
            </div>
          </motion.div>
        )}

        {positions.length > 0 ? (
          <div className="space-y-8">
            {activePositions.length > 0 && (
              <motion.div variants={fadeInUp}>
                <h2 className="text-2xl font-bold text-white mb-4">
                  Active Positions ({activePositions.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activePositions.map((position) => (
                    <PositionCard
                      key={position.id}
                      position={position}
                      onUpdatePosition={() => refetch()}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {completedPositions.length > 0 && (
              <motion.div variants={fadeInUp}>
                <h2 className="text-2xl font-bold text-white mb-4">
                  History ({completedPositions.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {completedPositions.map((position) => (
                    <PositionCard
                      key={position.id}
                      position={position}
                      onUpdatePosition={() => refetch()}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        ) : isLoading ? (
          <motion.div variants={fadeInUp} className="bg-gray-900 rounded-[32px] p-12 text-center border border-gray-700 shadow-lg">
            <div className="w-12 h-12 rounded-full border-4 border-[#CFFF04] border-t-transparent animate-spin mx-auto mb-6"></div>
            <h2 className="text-2xl font-bold text-white mb-3">Loading Positions...</h2>
            <p className="text-gray-400 font-medium text-sm">
              Fetching your market positions from the contract.
            </p>
          </motion.div>
        ) : (
          /* No positions found */
          <motion.div variants={fadeInUp} className="bg-gray-900 rounded-[32px] p-12 text-center border border-gray-700 shadow-lg">
            <Wallet size={40} className="text-gray-600 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-3">No Positions Yet</h2>
            <p className="text-gray-400 font-medium text-sm mb-8 max-w-sm mx-auto">
              You haven't taken any positions in prediction markets yet. Start exploring and place your first bet.
            </p>

            <Link href="/markets">
              <ButtonDark className="inline-flex items-center gap-2 cursor-pointer shadow-lg text-sm tracking-widest uppercase">
                Explore Markets
                <ArrowRight size={16} />
              </ButtonDark>
            </Link>

            <div className="mt-12 pt-8 border-t border-gray-700 flex justify-center">
              <Link
                href="/markets"
                className="text-white font-bold uppercase tracking-widest text-xs hover:text-[#CFFF04] flex items-center gap-2 transition-all"
              >
                Browse All Markets <ArrowRight size={14} />
              </Link>
            </div>
          </motion.div>
        )}
      </motion.div>
      </div>
    </div>
  )
}
