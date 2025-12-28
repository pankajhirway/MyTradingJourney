/**
 * This script creates a default account for a user by email.
 * Run with: npx tsx src/scripts/create-account.ts <email>
 */

import { db } from '../lib/db'

const email = process.argv[2]

if (!email) {
  console.error('Usage: npx tsx src/scripts/create-account.ts <email>')
  process.exit(1)
}

async function createAccount() {
  try {
    const user = await db.user.findUnique({
      where: { email },
    })

    if (!user) {
      console.error(`User with email "${email}" not found`)
      process.exit(1)
    }

    // Check if user already has an account
    const existingAccount = await db.account.findFirst({
      where: { userId: user.id },
    })

    if (existingAccount) {
      console.log(`User "${email}" already has an account: "${existingAccount.name}" (ID: ${existingAccount.id})`)
      process.exit(0)
    }

    // Create default account
    const account = await db.account.create({
      data: {
        userId: user.id,
        name: 'Default Account',
        baseCurrency: user.baseCurrency || 'USD',
        startingCapital: 0,
        currentCapital: 0,
        isActive: true,
      },
    })

    console.log(`✓ Created default account for user "${email}"`)
    console.log(`  Account ID: ${account.id}`)
    console.log(`  Account Name: ${account.name}`)
    console.log(`  Currency: ${account.baseCurrency}`)
  } catch (error) {
    console.error('Error creating account:', error)
    process.exit(1)
  } finally {
    await db.$disconnect()
  }
}

createAccount()
