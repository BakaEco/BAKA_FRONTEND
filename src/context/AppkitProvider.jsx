import { createAppKit } from '@reown/appkit/react'
import { WagmiProvider, createConfig } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { defineChain } from 'viem'

// --------------------------------------
// Query client
// --------------------------------------
const queryClient = new QueryClient()

// --------------------------------------
// WalletConnect Project ID
// --------------------------------------
const projectId = 'dc2da00b4c802a55603837fe02006f58'

// --------------------------------------
// DEFINE BERA Bepolia properly for WAGMI
// --------------------------------------
const berachainBepolia = defineChain({
  id: 80069,
  name: 'Berachain Bepolia',
  nativeCurrency: {
    name: 'BERA',
    symbol: 'BERA',
    decimals: 18
  },
  rpcUrls: {
    default: { http: ['https://bepolia.rpc.berachain.com'] },
    public: { http: ['https://bepolia.rpc.berachain.com'] }
  },
  blockExplorers: {
    default: {
      name: 'Berascan',
      url: 'https://bepolia.beratrail.io'
    }
  }
})

// --------------------------------------
// Metadata
// --------------------------------------
const metadata = {
  name: 'BaKa',
  description: 'BaKa',
  url: 'https://localhost:5173',
  icons: []
}

// --------------------------------------
// Single network here
// --------------------------------------
const networks = [berachainBepolia]

// --------------------------------------
// WAGMI ADAPTER (IMPORTANT: include chains)
// --------------------------------------
const wagmiAdapter = new WagmiAdapter({
  networks,
  projectId,
  ssr: true,
})

// --------------------------------------
// AppKit Configuration
// --------------------------------------
createAppKit({
  adapters: [wagmiAdapter],
  networks,
  projectId,
  metadata,
  features: {
    email: false,
    socials: [],
    analytics: true
  },
  enableWalletConnect: true,
  enableWalletGuide: true,
  themeMode: 'light',
})

// --------------------------------------
// Provider wrapper
// --------------------------------------
export function AppKitProvider({ children }) {
  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  )
}
