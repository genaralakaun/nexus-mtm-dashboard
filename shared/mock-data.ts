import type { User, Chat, ChatMessage, Agent, Transaction } from './types';
export const MOCK_USERS: User[] = [{ id: '1', name: 'Admin User' }];
export const MOCK_CHATS: Chat[] = [{ id: '1', title: 'Support' }];
export const MOCK_CHAT_MESSAGES: ChatMessage[] = [];
export const MOCK_AGENTS: Agent[] = [
  { id: '1', name: 'SkyWalker Gaming', email: 'sky@walker.gg', tier: 'Master', balance: 245000, sales: 1200000, status: 'Active', joinedAt: Date.now() - 2592000000 },
  { id: '2', name: 'Pixel Pro Distro', email: 'pixel@pro.io', tier: 'Sub-Agent', balance: 12500, sales: 450000, status: 'Active', joinedAt: Date.now() - 1296000000 },
  { id: '3', name: 'Elite Coins', email: 'contact@elite.com', tier: 'Dealer', balance: 1200, sales: 890000, status: 'Low Balance', joinedAt: Date.now() - 3888000000 },
  { id: '4', name: 'Nexus Sub-01', email: 'sub1@nexus.mtm', tier: 'Sub-Agent', balance: 88000, sales: 150000, status: 'Active', joinedAt: Date.now() - 432000000 },
];
export const MOCK_TRANSACTIONS: Transaction[] = Array.from({ length: 10 }).map((_, i) => ({
  id: `TXN-SEED-${1000 + i}`,
  senderId: 'SYSTEM',
  senderName: 'Admin Panel',
  receiverId: MOCK_AGENTS[i % MOCK_AGENTS.length].id,
  receiverName: MOCK_AGENTS[i % MOCK_AGENTS.length].name,
  amount: Math.floor(Math.random() * 50000) + 1000,
  type: i % 2 === 0 ? 'Credit' : 'Debit',
  status: 'Success',
  timestamp: Date.now() - (i * 3600000 * 2)
}));