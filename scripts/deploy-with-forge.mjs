#!/usr/bin/env node

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { exec } from 'child_process'
import { promisify } from 'util'
import 'dotenv/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const execAsync = promisify(exec)

async function tryCompileViaForge() {
  try {
    console.log('📦 Attempting to compile with Foundry/Forge...\n')
    const { stdout } = await execAsync('forge build --skip="test:*"', {
      cwd: __dirname + '/..',
      timeout: 30000,
    })
    console.log(stdout)
    return true
  } catch (e) {
    console.log('⚠️  Foundry not available, trying manual approach...\n')
    return false
  }
}

async function manualDeploy() {
  console.log('deployments manual approach is not yet fully implemented\n')
  console.log('Please use one of these methods:\n')
  console.log('Option 1: Using Foundry (Recommended)')
  console.log('  - Install Foundry: https://getfoundry.sh')
  console.log('  - Then run: forge build\n')

  console.log('Option 2: Using Hardhat')
  console.log('  - Fix hardhat config issues and run: npx hardhat compile\n')

  console.log('Option 3: Deploy pre-compiled')
  console.log('  - Provide the contract bytecode directly in this script\n')
  
  process.exit(1)
}

async function main() {
  const hasForge = await tryCompileViaForge()
  if (!hasForge) {
    await manualDeploy()
  }
}

main().catch((err) => {
  console.error('Error:', err.message)
  process.exit(1)
})
