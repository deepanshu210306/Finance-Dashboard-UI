import type { Transaction } from '../types'
import { mockTransactions } from '../data/mockTransactions'

/** Simulates a network fetch with latency (assignment optional: mock API). */
export function fetchMockLedger(delayMs = 450): Promise<Transaction[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockTransactions.map((t) => ({ ...t }))), delayMs)
  })
}
