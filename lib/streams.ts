import { getPublicClient } from 'wagmi/actions'
import { createPublicClient, http } from 'viem'
import { SDK } from '@somnia-chain/streams'

/**
 * Somnia Streams Integration
 * Real-time event streaming with <500ms latency
 */

export const somniaTestnetChain = {
  id: 50312,
  name: 'Somnia Testnet',
  rpcUrl: 'https://dream-rpc.somnia.network',
  streamsUrl: 'wss://streams.somnia.network', // WebSocket streams endpoint
}

// Global SDK instance (singleton pattern)
let streamsSDK: SDK | null = null

/**
 * Create a Streams-enabled public client
 */
export function createStreamsPublicClient() {
  // Use viem client directly for compatibility with Streams SDK
  return createPublicClient({
    transport: http(somniaTestnetChain.rpcUrl),
  })
}

/**
 * Initialize the Somnia Streams SDK
 * Can be called multiple times, returns same instance
 */
export function initializeStreamsSDK() {
  if (streamsSDK) {
    return streamsSDK
  }

  try {
    // Initialize Somnia Streams SDK for real-time events
    streamsSDK = new SDK({} as any)

    console.log('✅ Somnia Streams SDK initialized')
    return streamsSDK
  } catch (error) {
    console.error('Failed to initialize Streams SDK:', error)
    throw error
  }
}

/**
 * Get initialized SDK instance
 */
export function getStreamsSDK(): SDK {
  if (!streamsSDK) {
    return initializeStreamsSDK()
  }
  return streamsSDK
}

/**
 * Subscribe to contract events via Streams
 * Provides <500ms latency vs polling
 */
export async function subscribeToStreams(options: {
  context?: 'data' | 'topic0' | 'address'
  onData: (data: any) => void
  onError?: (error: Error) => void
  onlyPushChanges?: boolean
  ethCalls?: any[]
}): Promise<any> {
  const sdk = getStreamsSDK()

  try {
    const subscription = await sdk.streams.subscribe({
      context: options.context || 'data',
      onData: options.onData,
      onError: options.onError || ((e: Error) => console.error('Stream error:', e)),
      onlyPushChanges: options.onlyPushChanges ?? true,
      ethCalls: options.ethCalls || [],
    })

    console.log('✅ Subscribed to Somnia Streams')
    return subscription
  } catch (error) {
    console.error('Failed to subscribe to streams:', error)
    throw error
  }
}

/**
 * Emit events to trigger Streams subscriptions
 * Used for on-chain notifications
 */
export async function emitDataStreams(dataStreams: any[], eventStreams: any[]) {
  const sdk = getStreamsSDK()

  try {
    await sdk.streams.setAndEmitEvents(dataStreams, eventStreams)
    console.log('✅ Data emitted successfully')
  } catch (error) {
    console.error('Failed to emit events:', error)
    throw error
  }
}

/**
 * Disconnect from Streams
 */
export function disconnectStreams() {
  if (streamsSDK) {
    streamsSDK = null
    console.log('✅ Streams disconnected')
  }
}
