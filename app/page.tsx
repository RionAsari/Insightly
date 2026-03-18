"use client";

import React from 'react';
import Script from 'next/script';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ButtonPrimary, ButtonDark } from './components/Button';
import { TestimonialSlider } from './components/TestimonialSlider';

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.6, // Wait for loader curtain to mostly pull away
      staggerChildren: 0.15
    }
  }
};

const fadeInUpDelayed = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] as const } }
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] as const } }
};

export default function InsightlyLandingPage() {
  return (
    <>
      <div className="bg-background-base text-text-primary transition-colors duration-200" style={{ marginTop: '-66px' }}>

        <section className="relative bg-background-dark pb-24 pt-64 overflow-hidden">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center lg:items-stretch">
              <motion.div
                className="z-10 flex flex-col justify-center"
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
              >
                <motion.h1
                  variants={fadeInUp}
                  className="text-5xl md:text-7xl lg:text-8xl leading-none font-black text-text-primary mb-6 tracking-tighter uppercase"
                >
                  Real-Time <br />
                  Prediction <br />
                  <span className="text-primary">Markets</span>
                </motion.h1>
                <motion.p variants={fadeInUp} className="text-lg text-text-secondary mb-8 max-w-md">
                  The fastest prediction market on EVM. Sub-500ms live updates powered by Somnia's streaming infrastructure.
                </motion.p>
                <motion.div variants={fadeInUp}>
                  <Link href="/markets" className="mb-16 self-start inline-block">
                    <ButtonPrimary className="uppercase tracking-wide !px-8 !py-3 w-full">
                      Explore
                    </ButtonPrimary>
                  </Link>
                </motion.div>
                <motion.div variants={staggerContainer} className="grid grid-cols-3 gap-8 border-t border-gray-800 pt-8 mt-auto">
                  <motion.div variants={fadeInUp}>
                    <div className="text-3xl md:text-4xl font-bold text-text-primary font-mono text-primary mb-1">&lt;500ms</div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide">Streams Latency</div>
                  </motion.div>
                  <motion.div variants={fadeInUp}>
                    <div className="text-3xl md:text-4xl font-bold text-text-primary font-mono text-primary mb-1">LIVE</div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide">Real-Time Updates</div>
                  </motion.div>
                  <motion.div variants={fadeInUp}>
                    <div className="text-3xl md:text-4xl font-bold text-text-primary font-mono text-primary mb-1">STT</div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide">Settled Bets</div>
                  </motion.div>
                </motion.div>
              </motion.div>
              <div className="relative flex justify-center lg:justify-end lg:h-full lg:w-full">
                <motion.div
                  className="w-full aspect-square lg:aspect-auto lg:h-full relative"
                  variants={scaleIn}
                  initial="hidden"
                  animate="visible"
                >
                  <div className="absolute inset-0 rounded-[3rem] overflow-hidden">
                    <img
                      alt="Abstract colorful gradient wave"
                      className="w-full h-full object-cover animate-gradient-wave"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1wb42AfZyALSre89YhU-Kjz3sqwzWZ_9tDNFHadDCALwBpVPGOYDO-smDPPBuz1EUQfuxu5uctM2Hj_FjfDQNii8fSvga13VZNyrywbiIPNWXQVl7W-iTvNGripCh4Z74OmSCEGBMnfPARRjVxtmVSL0pYD4L387CpdMNlA-Z5Ow3Zl_nXKR_wOsrjJJGin0wPqscn96VaJ8wWPx5Tui6LkgFuRpk_PYS0WtpbG-bZ_Rj_QqwX9ia6XgsyfBTNJyb_NmpWeBMUb4d"
                    />
                    <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-background-dark rounded-tl-[100%]">
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        <motion.section
          className="bg-[#121212] py-12 overflow-hidden"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1 }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
            <p className="text-center text-sm uppercase tracking-widest text-gray-500 dark:text-gray-400">Built on Somnia Testnet</p>
          </div>
          <div className="relative w-full overflow-hidden">
            <div className="flex animate-marquee whitespace-nowrap py-4 items-center opacity-60 grayscale hover:grayscale-0 transition-all duration-500 w-max">
              {[...Array(2)].map((_, index) => (
                <React.Fragment key={index}>
                  <div className="flex items-center justify-center w-32 h-32 bg-[#1A1A1A] rounded-full shrink-0 mx-6">
                    <span className="font-bold text-xs">SOMNIA</span>
                  </div>
                  <div className="flex items-center justify-center w-32 h-32 bg-[#1A1A1A] rounded-full shrink-0 mx-6">
                    <span className="font-bold text-lg">WAGMI</span>
                  </div>
                  <div className="flex items-center justify-center w-32 h-32 bg-[#1A1A1A] rounded-full shrink-0 mx-6">
                    <span className="font-bold text-lg lowercase italic">STREAMS</span>
                  </div>
                  <div className="flex items-center justify-center w-32 h-32 bg-[#1A1A1A] rounded-full shrink-0 mx-6">
                    <span className="font-bold text-sm">EVM</span>
                  </div>
                  <div className="flex items-center justify-center w-32 h-32 bg-[#1A1A1A] rounded-full shrink-0 mx-6">
                    <span className="font-bold text-xs">REACT</span>
                  </div>
                  <div className="flex items-center justify-center w-32 h-32 bg-[#1A1A1A] rounded-full shrink-0 mx-6">
                    <span className="font-bold text-xs">SOMNIA</span>
                  </div>
                  <div className="flex items-center justify-center w-32 h-32 bg-[#1A1A1A] rounded-full shrink-0 mx-6">
                    <span className="font-bold text-lg">WAGMI</span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
        </motion.section>

        <section className="bg-background-dark py-24">
          <motion.div
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <div className="flex flex-col md:flex-row justify-between items-start mb-16 gap-8">
              <motion.h2 variants={fadeInUp} className="text-5xl md:text-6xl font-black text-text-primary uppercase leading-none max-w-lg">
                See the <br /> Future Live
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-text-secondary max-w-md text-sm leading-relaxed mt-2">
                Traditional prediction markets refresh every 30 seconds. Somnia's low-latency infrastructure powers real-time market events streaming directly to your dashboard—sub-500ms updates, always.
              </motion.p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <motion.div variants={fadeInUp} className="card p-8 md:p-12 border-border relative overflow-hidden group hover:border-gray-600 transition-colors">
                <div className="mb-8">
                  <span className="bg-primary/20 text-primary text-xs font-bold px-2 py-1 rounded uppercase border border-primary/30">Technology</span>
                </div>
                <h3 className="text-3xl text-white mb-4 font-sans font-medium">Streaming Events</h3>
                <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
                  Somnia's Reactivity module streams contract events via WebSocket to your browser. Bets, resolutions, and payouts appear instantly—no polling, no page refresh needed.
                </p>
                <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gray-700 to-transparent opacity-50"></div>
              </motion.div>
              <motion.div variants={fadeInUp} className="card p-8 md:p-12 border-border relative overflow-hidden group hover:border-gray-600 transition-colors">
                <div className="mb-8">
                  <span className="bg-primary/20 text-primary text-xs font-bold px-2 py-1 rounded uppercase border border-primary/30">Economics</span>
                </div>
                <h3 className="text-3xl text-white mb-4 font-sans font-medium">Parimutuel Payouts</h3>
                <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
                  Winners split the entire pool proportionally to their stake. This maximizes your upside from market mispricings, with pure STT settlement on Somnia.
                </p>
              </motion.div>
            </div>
          </motion.div>
        </section>

        <section className="bg-background-dark py-24 relative overflow-hidden">
          <motion.div
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <motion.div variants={scaleIn} className="order-2 lg:order-1 relative">
                <div className="w-full aspect-[4/3] bg-background-base rounded-3xl overflow-hidden relative">
                  <img
                    alt="Marketing Abstract Background"
                    className="w-full h-full object-cover opacity-80"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBa-_qWu1sibcQY-WFHTgxZXCAbOuRj330JVzD7OBeYG4Bq6W67oHWDl2rE_5vIDFsY462y-1NRPqiZ9W_2XEfenDXOoHnF6Zsr6NcR7M3YmucMSstqXtoP_7rzerSQkGtv5PZQ1Q0UwbSn3c5NcoOynDvKdqQnaLGoOW7N5prWgaAXMjesSTVzsAMb2gmlIldeD2h6fOsjdBO8fngvtJMunt6D-Cxe7gf2GSAMDqW-BndTtrG2ju35ERX_UQBANCZCHVU70B0UMyqu"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="display-font text-6xl text-white/10 select-none text-center">Encrypted<br />Commitment</span>
                  </div>
                </div>
              </motion.div>
              <div className="order-1 lg:order-2">
                <motion.div variants={fadeInUp} className="inline-block bg-primary/20 text-primary text-xs font-bold px-3 py-1 rounded-sm uppercase mb-6">
                  Real-Time Dashboard
                </motion.div>
                <motion.h2 variants={fadeInUp} className="text-5xl md:text-7xl font-black text-text-primary uppercase leading-[0.9] mb-6">
                  Live <br /> Positions
                </motion.h2>
                <motion.p variants={fadeInUp} className="text-text-secondary text-lg mb-8 max-w-md">
                  Your portfolio updates as soon as you place a bet. Market closures and resolutions notify you instantly. Claim buttons appear without page refreshes.
                </motion.p>
                <motion.div variants={fadeInUp}>
                  <Link href="/markets" className="inline-block">
                    <ButtonPrimary className="uppercase tracking-wide !px-8 !py-3 w-full">
                      View Markets
                    </ButtonPrimary>
                  </Link>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="bg-black py-24">
          <motion.div
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.h2 variants={fadeInUp} className="text-4xl text-white font-serif mb-16">Built for Somnia Testnet</motion.h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div variants={fadeInUp} className="border border-gray-700 rounded-3xl p-8 text-center flex flex-col items-center hover:bg-gray-900 transition-colors">
                <h3 className="text-2xl font-black text-white uppercase display-font mb-4">Open Source</h3>
                <p className="text-gray-400 text-xs mb-8">Full codebase on GitHub. Verify the Solidity contracts, streaming architecture, and Wagmi + RainbowKit integration.</p>
                <Link href="#" className="w-full mt-auto">
                  <ButtonDark className="w-full text-xs font-medium !py-3 uppercase border-gray-600">Documentation</ButtonDark>
                </Link>
              </motion.div>
              <motion.div variants={fadeInUp} className="border border-gray-700 rounded-3xl p-8 text-center flex flex-col items-center hover:bg-gray-900 transition-colors">
                <h3 className="text-2xl font-black text-white uppercase display-font mb-4">Somnia Streams</h3>
                <p className="text-gray-400 text-xs mb-8">Integrated with Somnia's Reactivity module for sub-500ms event streaming. Live market updates powered by WebSocket events.</p>
                <Link href="#" className="w-full mt-auto">
                  <ButtonDark className="w-full text-xs font-medium !py-3 uppercase border-gray-600">Learn more</ButtonDark>
                </Link>
              </motion.div>
              <motion.div variants={fadeInUp} className="border border-gray-700 rounded-3xl p-8 text-center flex flex-col items-center hover:bg-gray-900 transition-colors">
                <h3 className="text-2xl font-black text-white uppercase display-font mb-4">Solidity EVM</h3>
                <p className="text-gray-400 text-xs mb-8">Smart contracts written in Solidity 0.8.20 for permissionless market creation, betting, and settlement on Somnia Testnet.</p>
                <Link href="#" className="w-full mt-auto">
                  <ButtonDark className="w-full text-xs font-medium !py-3 uppercase border-gray-600">Learn more</ButtonDark>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </section>

        <section className="bg-gray-900 dark:bg-neutral-900 py-20 overflow-hidden border-t border-gray-800">
          <motion.div
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 text-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl text-white font-serif uppercase tracking-widest">Features You'll Love</h2>
          </motion.div>
          <motion.div
            className="overflow-x-auto hide-scrollbar pb-4 w-full flex justify-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <div className="flex space-x-6 w-max px-4">
              <motion.div variants={scaleIn} className="bg-card-dark rounded-full py-3 px-6 flex items-center space-x-3 border border-gray-700 min-w-[200px]">
                <div className="bg-primary rounded-full p-1 text-black w-6 h-6 flex items-center justify-center font-bold">
                  <span className="material-icons-outlined text-sm">flash_on</span>
                </div>
                <span className="text-white text-sm font-medium">&lt;500ms Updates</span>
              </motion.div>
              <motion.div variants={scaleIn} className="bg-card-dark rounded-full py-3 px-6 flex items-center space-x-3 border border-gray-700 min-w-[200px]">
                <div className="bg-primary rounded-full p-1 text-black w-6 h-6 flex items-center justify-center font-bold">
                  <span className="material-icons-outlined text-sm">storage</span>
                </div>
                <span className="text-white text-sm font-medium">Per-Account Caching</span>
              </motion.div>
              <motion.div variants={scaleIn} className="bg-card-dark rounded-full py-3 px-6 flex items-center space-x-3 border border-gray-700 min-w-[220px]">
                <div className="bg-primary rounded-full p-1 text-black w-6 h-6 flex items-center justify-center font-bold">
                  <span className="material-icons-outlined text-sm">currency_bitcoin</span>
                </div>
                <span className="text-white text-sm font-medium">STT Settlement</span>
              </motion.div>
              <motion.div variants={scaleIn} className="bg-card-dark rounded-full py-3 px-6 flex items-center space-x-3 border border-gray-700 min-w-[200px]">
                <div className="bg-primary rounded-full p-1 text-black w-6 h-6 flex items-center justify-center font-bold">
                  <span className="material-icons-outlined text-sm">shield</span>
                </div>
                <span className="text-white text-sm font-medium">Non-Custodial</span>
              </motion.div>
              <motion.div variants={scaleIn} className="bg-card-dark rounded-full py-3 px-6 flex items-center space-x-3 border border-gray-700 min-w-[180px]">
                <div className="bg-primary rounded-full p-1 text-black w-6 h-6 flex items-center justify-center font-bold">
                  <span className="material-icons-outlined text-sm">sync</span>
                </div>
                <span className="text-white text-sm font-medium">Auto-Refresh</span>
              </motion.div>
            </div>
          </motion.div>
        </section>

        <section className="bg-black py-24">
          <motion.div
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-8">
                <motion.div variants={fadeInUp} className="border border-gray-800 rounded-3xl p-8 md:p-10 hover:border-gray-600 transition-colors">
                  <h3 className="text-white text-xl font-medium mb-3">Place Your Bet</h3>
                  <p className="text-gray-500 text-xs leading-relaxed max-w-sm">
                    Choose YES or NO, set your stake in STT, and confirm with your wallet. Your position is locked in escrow. Within 500ms, it appears in your portfolio.
                  </p>
                </motion.div>
                <motion.div variants={fadeInUp} className="border border-gray-800 rounded-3xl p-8 md:p-10 hover:border-gray-600 transition-colors">
                  <h3 className="text-white text-xl font-medium mb-3">Watch Live Updates</h3>
                  <p className="text-gray-500 text-xs leading-relaxed max-w-sm">
                    As other bets stream in, odds update in real time. You can switch tabs, close the app, or check back hours later—your position persists via smart caching.
                  </p>
                </motion.div>
              </div>
              <motion.div variants={fadeInUp} className="border border-gray-800 rounded-3xl p-8 md:p-10 flex flex-col justify-center hover:border-gray-600 transition-colors">
                <div className="max-w-sm">
                  <h3 className="text-white text-xl font-medium mb-3">Claim Winnings</h3>
                  <p className="text-gray-500 text-xs leading-relaxed">
                    Market resolves. You get notified instantly. Click "Claim" and your proportional share of the winning pool transfers directly to your wallet in STT.
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </section>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeInUp}
        >
          <TestimonialSlider />
        </motion.div>

      </div >
    </>
  );
}
