import { IndexedEntity, Entity, Env } from "./core-utils";
import type { User, Chat, ChatMessage, Agent, Transaction, Employee, Customer, SystemSettings, MasterAccount, Receipt, Bank, SystemLog, SessionSummary } from "@shared/types";
import { MOCK_CHAT_MESSAGES, MOCK_CHATS, MOCK_USERS, MOCK_AGENTS, MOCK_TRANSACTIONS } from "@shared/mock-data";
export class MasterEntity extends Entity<MasterAccount> {
  static readonly entityName = "master";
  static readonly initialState: MasterAccount = { id: "global-master", balance: 500000, banks: [{ id: '1', name: 'Maybank', accountNumber: '564210009988', holderName: 'NEXUS MTM HQ' }], receipts: [], sessionHistory: [] };
  constructor(env: Env) { super(env, "global-master"); }
  async updateBalance(amount: number): Promise<MasterAccount> {
    return this.mutate(s => {
      const nextBalance = (s.balance || 0) + amount;
      if (nextBalance < 0 && amount < 0) throw new Error("Insufficient Master HQ liquidity.");
      return { ...s, balance: nextBalance };
    });
  }
  async archiveSession(summary: SessionSummary): Promise<MasterAccount> {
    return this.mutate(s => ({ ...s, sessionHistory: [summary, ...(s.sessionHistory || [])].slice(0, 50) }));
  }
  async addReceipt(receipt: Receipt): Promise<MasterAccount> {
    return this.mutate(s => ({ ...s, receipts: [receipt, ...(s.receipts || [])].slice(0, 100) }));
  }
  async updateReceiptStatus(receiptId: string, status: Receipt['status']): Promise<MasterAccount> {
    return this.mutate(s => {
      const idx = s.receipts.findIndex(r => r.id === receiptId);
      if (idx === -1) return s;
      const receipts = [...s.receipts];
      const target = receipts[idx];
      if (target.status !== 'Pending') return s;
      receipts[idx] = { ...target, status };
      return { ...s, receipts, balance: status === 'Verified' ? s.balance + target.amount : s.balance };
    });
  }
}
export class EmployeeEntity extends IndexedEntity<Employee> {
  static readonly entityName = "employee";
  static readonly indexName = "employees";
  static readonly initialState: Employee = { id: "", nama_penuh: "", no_telefon_1: "", no_waris: "", alamat_tetap: "", emel: "", nama_bank: "", no_akaun_bank: "", username: "", passwordHash: "", status: "Pending", balance: 0, joinedAt: 0, kioskEnabled: true };
  static seedData: Employee[] = [
    { id: "seed-worker-1", nama_penuh: "Irfan Hakim", username: "irfan_kiosk", no_telefon_1: "60123456789", balance: 5000, status: "Active", joinedAt: Date.now(), emel: "irfan@nexus.com", no_waris: "60199988877", alamat_tetap: "Kuala Lumpur", nama_bank: "Maybank", no_akaun_bank: "123456789", kioskEnabled: true, passwordHash: "pass" }
  ];
  async updateBalance(amount: number): Promise<Employee> {
    return this.mutate(s => {
      const next = s.balance + amount;
      if (next < 0 && amount < 0) throw new Error(`Worker [${s.username}] has insufficient credits.`);
      return { ...s, balance: next };
    });
  }
}
export class AgentEntity extends IndexedEntity<Agent> {
  static readonly entityName = "agent";
  static readonly indexName = "agents";
  static readonly initialState: Agent = { id: "", name: "", email: "", tier: "Sub-Agent", balance: 0, sales: 0, status: "Active", joinedAt: 0 };
  static seedData = MOCK_AGENTS;
  async updateBalance(amount: number): Promise<Agent> {
    return this.mutate(s => {
      const next = s.balance + amount;
      if (next < 0 && amount < 0) throw new Error("Insufficient Agent balance.");
      return { ...s, balance: next };
    });
  }
}
export class CustomerEntity extends IndexedEntity<Customer> {
  static readonly entityName = "customer";
  static readonly indexName = "customers";
  static readonly initialState: Customer = { id: "", phone: "", platform: "PUBG", balance: 0, winnings: 0, gameId: "", idPass: "", status: "Active", joinedAt: 0, workerId: "" };
  async updateBalance(amount: number): Promise<Customer> {
    return this.mutate(s => {
      const next = s.balance + amount;
      if (next < 0 && amount < 0) throw new Error("Buyer has insufficient balance.");
      return { ...s, balance: next };
    });
  }
}
export class TransactionEntity extends IndexedEntity<Transaction> {
  static readonly entityName = "transaction";
  static readonly indexName = "transactions";
  static readonly initialState: Transaction = { id: "", senderId: "", senderName: "", receiverId: "", receiverName: "", amount: 0, type: "Credit", status: "Pending", timestamp: 0 };
  static seedData = MOCK_TRANSACTIONS;
}
export class SystemLogEntity extends IndexedEntity<SystemLog> {
  static readonly entityName = "system-log";
  static readonly indexName = "system-logs";
  static readonly initialState: SystemLog = { id: "", adminId: "", adminName: "", action: "Update Status", targetId: "", targetName: "", timestamp: 0 };
}
export class SettingsEntity extends Entity<SystemSettings> {
  static readonly entityName = "settings";
  static readonly initialState: SystemSettings = { withdrawThreshold: 2000, currency: "RM", enableMaintenance: false, autoAudit: true, spreadMargin: 10, minDeposit: 100, maxDeposit: 50000 };
  constructor(env: Env) { super(env, "global"); }
}
export class UserEntity extends IndexedEntity<User> {
  static readonly entityName = "user";
  static readonly indexName = "users";
  static readonly initialState: User = { id: "", name: "" };
  static seedData = MOCK_USERS;
}
export class RateLimitEntity extends IndexedEntity<{id: string, buckets: Record<string, number>}> {
  static readonly entityName = "rate-limit";
  static readonly indexName = "rate-limits";
  static readonly initialState = { id: "", buckets: {} };
  async checkLimit(threshold: number) {
    const bucketKey = new Date().toISOString().slice(0, 13);
    let current = 0;
    await this.mutate(s => {
      const count = (s.buckets[bucketKey] || 0) + 1;
      current = count;
      return { ...s, buckets: { [bucketKey]: count } };
    });
    return { limited: current > threshold, current };
  }
}