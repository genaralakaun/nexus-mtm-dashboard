export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  retryAfter?: number; // Seconds for Rate Limit/Maintenance
}
export type AgentTier = 'Master' | 'Dealer' | 'Sub-Agent';
export type AgentStatus = 'Active' | 'Low Balance' | 'Suspended';
export interface Agent {
  id: string;
  name: string;
  email: string;
  tier: AgentTier;
  balance: number;
  sales: number;
  status: AgentStatus;
  parentAgentId?: string;
  joinedAt: number;
}
export type TransactionType = 'Credit' | 'Debit' | 'Bonus' | 'Recall' | 'Top-up Sale' | 'Withdraw' | 'Deposit' | 'Bulk Top-up' | 'Bulk Withdrawal' | 'ID Reset';
export type TransactionStatus = 'Success' | 'Pending' | 'Failed' | 'Rejected';
export interface Transaction {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
  timestamp: number;
  note?: string;
  isHighAlert?: boolean;
}
export interface SystemLog {
  id: string;
  adminId: string;
  adminName: string;
  action: 'Update Status' | 'Change Settings' | 'Kiosk Toggle' | 'Manual Deposit' | 'Bank Update' | 'Audit Verification' | 'Deposit Request' | 'Deposit Approval' | 'Deposit Rejection' | 'Session Close' | 'Log Purge';
  targetId: string;
  targetName: string;
  timestamp: number;
  details?: string;
}
export interface Bank {
  id: string;
  name: string;
  accountNumber: string;
  holderName: string;
}
export type ReceiptStatus = 'Verified' | 'Pending' | 'Rejected' | 'Flagged';
export interface Receipt {
  id: string;
  amount: number;
  date: number;
  file: string; // base64 representation
  status: ReceiptStatus;
  isSuspicious?: boolean;
  auditNote?: string;
}
export interface SessionSummary {
  timestamp: number;
  turnover: number;
  profit: number;
  volume: number;
}
export interface MasterAccount {
  id: string;
  balance: number;
  banks: Bank[];
  receipts: Receipt[];
  sessionHistory: SessionSummary[];
}
export type GamePlatform = 'PUBG' | 'Mobile Legends' | 'Free Fire' | 'CODM' | 'Roblox' | 'Mega888' | 'Kiss918';
export type CustomerStatus = 'Active' | 'Pending';
export interface Customer {
  id: string;
  phone: string;
  platform: GamePlatform;
  balance: number;
  winnings: number;
  gameId: string;
  idPass: string;
  status: CustomerStatus;
  joinedAt: number;
  workerId: string;
  isVerified?: boolean;
  lastVerifiedAt?: number;
}
export type EmployeeStatus = 'Pending' | 'Active' | 'Suspended' | 'Terminated';
export interface Employee {
  id: string;
  nama_penuh: string;
  no_telefon_1: string;
  no_waris: string;
  alamat_tetap: string;
  emel: string;
  nama_bank: string;
  no_akaun_bank: string;
  username: string;
  passwordHash: string;
  status: EmployeeStatus;
  balance: number;
  joinedAt: number;
  kioskEnabled?: boolean;
}
export interface SystemSettings {
  withdrawThreshold: number;
  currency: string;
  enableMaintenance: boolean;
  autoAudit: boolean;
  spreadMargin: number;
  minDeposit: number;
  maxDeposit: number;
}
export interface DashboardStats {
  totalRevenue: number;
  netProfit: number;
  activeAgents: number;
  creditsOut: number;
  pendingRequests: number;
  highAlertCount: number;
  turnover: number;
  masterBalance: number;
  retailVolume: number;
  bulkVolume: number;
  globalCuciTotal: number;
}
export interface User {
  id: string;
  name: string;
}
export interface Chat {
  id: string;
  title: string;
}
export interface ChatMessage {
  id: string;
  chatId: string;
  userId: string;
  text: string;
  ts: number;
}