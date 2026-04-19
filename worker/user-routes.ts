import type { Hono } from "hono";
import type { Env } from './core-utils';
import { AgentEntity, TransactionEntity, EmployeeEntity, CustomerEntity, SettingsEntity, MasterEntity, SystemLogEntity, RateLimitEntity } from "./entities";
import { ok, bad, notFound } from './core-utils';
import type { Transaction, Employee, Customer, SystemSettings, MasterAccount, Bank, Receipt, SystemLog, SessionSummary } from "@shared/types";
async function logAction(env: Env, action: SystemLog['action'], targetId: string, targetName: string, details?: string) {
  const log: SystemLog = {
    id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    adminId: 'MASTER-HQ',
    adminName: 'Master Admin',
    action,
    targetId,
    targetName,
    timestamp: Date.now(),
    details
  };
  await SystemLogEntity.create(env, log);
}
async function enforceSecurity(c: any, env: Env, isWrite: boolean = false) {
  const settings = new SettingsEntity(env);
  const s = await settings.getState();
  const isAdmin = c.req.header('X-Admin-Key') === 'MASTER-HQ';
  if (s.enableMaintenance && !isAdmin) {
    return { error: 'System is under maintenance. Access restricted.', status: 503 };
  }
  if (isWrite) {
    const ip = c.req.header('CF-Connecting-IP') || 'local';
    const rateLimiter = new RateLimitEntity(env, ip);
    const { limited } = await rateLimiter.checkLimit(20);
    if (limited) return { error: 'Too many requests. Please wait.', status: 429 };
  }
  const country = c.req.header('CF-IPCountry') || 'UNKNOWN';
  if (!['MY', 'SG', 'UNKNOWN'].includes(country)) {
    return { error: 'Access restricted by geography.', status: 403 };
  }
  return null;
}
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // SEED DATA INITIALIZATION
  app.post('/api/sys/seed', async (c) => {
    await AgentEntity.ensureSeed(c.env);
    await EmployeeEntity.ensureSeed(c.env);
    await TransactionEntity.ensureSeed(c.env);
    return ok(c, { message: 'Seed data verified' });
  });
  // MASTER & SESSION
  app.get('/api/master', async (c) => {
    return ok(c, await new MasterEntity(c.env).getState());
  });
  app.post('/api/master/deposit', async (c) => {
    const sec = await enforceSecurity(c, c.env, true);
    if (sec) return c.json({ success: false, error: sec.error }, sec.status as any);
    const { amount, receiptFile } = await c.req.json();
    const master = new MasterEntity(c.env);
    const receipt: Receipt = {
      id: `RCP-${Date.now()}`,
      amount,
      date: Date.now(),
      file: receiptFile,
      status: 'Pending',
      isSuspicious: amount > 10000
    };
    await master.addReceipt(receipt);
    await logAction(c.env, 'Deposit Request', 'MASTER', 'Liquidity', `Requested injection of ${amount} CR`);
    return ok(c, receipt);
  });
  app.post('/api/master/verify-deposit', async (c) => {
    const sec = await enforceSecurity(c, c.env, true);
    if (sec) return c.json({ success: false, error: sec.error }, sec.status as any);
    const { receiptId, action } = await c.req.json();
    const master = new MasterEntity(c.env);
    const status = action === 'approve' ? 'Verified' : 'Rejected';
    await master.updateReceiptStatus(receiptId, status);
    await logAction(c.env, action === 'approve' ? 'Deposit Approval' : 'Deposit Rejection', 'MASTER', 'Liquidity', `Receipt ${receiptId} verified as ${status}`);
    return ok(c, { success: true });
  });
  app.post('/api/master/close-session', async (c) => {
    const sec = await enforceSecurity(c, c.env, true);
    if (sec) return c.json({ success: false, error: sec.error }, sec.status as any);
    const txns = await TransactionEntity.list(c.env, null, 1000);
    const retailSales = txns.items.filter(t => ['Top-up Sale', 'Bulk Top-up'].includes(t.type)).reduce((acc, t) => acc + t.amount, 0);
    const summary: SessionSummary = { timestamp: Date.now(), turnover: retailSales, profit: retailSales * 0.1, volume: txns.items.length };
    await new MasterEntity(c.env).archiveSession(summary);
    await TransactionEntity.deleteMany(c.env, txns.items.map(t => t.id));
    return ok(c, summary);
  });
  // EMPLOYEE MANAGEMENT
  app.get('/api/employees', async (c) => {
    const list = await EmployeeEntity.list(c.env, null, 1000);
    return ok(c, list.items);
  });
  app.post('/api/employees/register', async (c) => {
    const body = await c.req.json();
    const emp = await EmployeeEntity.create(c.env, { ...EmployeeEntity.initialState, ...body, id: `EMP-${Date.now()}`, joinedAt: Date.now(), status: 'Pending' });
    return ok(c, emp);
  });
  app.patch('/api/employees/:id/status', async (c) => {
    const { status } = await c.req.json();
    const emp = new EmployeeEntity(c.env, c.req.param('id'));
    await emp.patch({ status });
    return ok(c, await emp.getState());
  });
  app.patch('/api/employees/:id/kiosk', async (c) => {
    const { enabled } = await c.req.json();
    const emp = new EmployeeEntity(c.env, c.req.param('id'));
    await emp.patch({ kioskEnabled: enabled });
    return ok(c, await emp.getState());
  });
  app.post('/api/employees/:id/topup', async (c) => {
    const id = c.req.param('id');
    const { amount } = await c.req.json();
    const master = new MasterEntity(c.env);
    const emp = new EmployeeEntity(c.env, id);
    const state = await emp.getState();
    await master.updateBalance(-amount);
    await emp.updateBalance(amount);
    const txn: Transaction = { id: `TXN-${Date.now()}`, senderId: 'MASTER', senderName: 'Master HQ', receiverId: id, receiverName: state.nama_penuh, amount, type: 'Credit', status: 'Success', timestamp: Date.now() };
    await TransactionEntity.create(c.env, txn);
    return ok(c, txn);
  });
  app.post('/api/employees/:id/recall', async (c) => {
    const id = c.req.param('id');
    const { amount } = await c.req.json();
    const master = new MasterEntity(c.env);
    const emp = new EmployeeEntity(c.env, id);
    const state = await emp.getState();
    await emp.updateBalance(-amount);
    await master.updateBalance(amount);
    const txn: Transaction = { id: `TXN-REC-${Date.now()}`, senderId: id, senderName: state.nama_penuh, receiverId: 'MASTER', receiverName: 'Master HQ', amount, type: 'Recall', status: 'Success', timestamp: Date.now() };
    await TransactionEntity.create(c.env, txn);
    return ok(c, txn);
  });
  app.get('/api/employees/:id/dashboard', async (c) => {
    const id = c.req.param('id');
    const emp = await new EmployeeEntity(c.env, id).getState();
    const txns = await TransactionEntity.list(c.env, null, 500);
    const recentTx = txns.items.filter(t => t.senderId === id || t.receiverId === id).slice(0, 10);
    const volume = Array.from({ length: 7 }).map((_, i) => ({ name: i.toString(), value: Math.floor(Math.random() * 1000) }));
    return ok(c, { employee: emp, recentTx, volume });
  });
  app.get('/api/employees/:id/customers', async (c) => {
    const id = c.req.param('id');
    const list = await CustomerEntity.list(c.env, null, 1000);
    return ok(c, list.items.filter(cust => cust.workerId === id));
  });
  // CUSTOMER & RETAIL
  app.get('/api/customers', async (c) => {
    const workerId = c.req.query('workerId');
    const list = await CustomerEntity.list(c.env, null, 1000);
    if (workerId) return ok(c, list.items.filter(cust => cust.workerId === workerId));
    return ok(c, list.items);
  });
  app.post('/api/customers/register', async (c) => {
    const body = await c.req.json();
    const { workerId, amount } = body;
    const emp = new EmployeeEntity(c.env, workerId);
    const empState = await emp.getState();
    await emp.updateBalance(-amount);
    const custId = `CST-${Date.now()}`;
    const customer = await CustomerEntity.create(c.env, { ...CustomerEntity.initialState, ...body, id: custId, balance: amount, joinedAt: Date.now(), isVerified: true });
    const txn: Transaction = { id: `TXN-SALE-${Date.now()}`, senderId: workerId, senderName: empState.nama_penuh, receiverId: custId, receiverName: body.phone, amount, type: 'Top-up Sale', status: 'Success', timestamp: Date.now() };
    await TransactionEntity.create(c.env, txn);
    return ok(c, { customer, transaction: txn });
  });
  app.post('/api/customers/bulk-action', async (c) => {
    const { customerIds, amount, type, workerId } = await c.req.json();
    const emp = new EmployeeEntity(c.env, workerId);
    const empState = await emp.getState();
    let processed = 0;
    for (const id of customerIds) {
      try {
        const cust = new CustomerEntity(c.env, id);
        const custState = await cust.getState();
        if (type === 'topup') {
          await emp.updateBalance(-amount);
          await cust.updateBalance(amount);
        } else {
          await cust.updateBalance(-amount);
          await emp.updateBalance(amount);
        }
        await TransactionEntity.create(c.env, { id: `TXN-BULK-${Date.now()}-${processed}`, senderId: type === 'topup' ? workerId : id, senderName: type === 'topup' ? empState.nama_penuh : custState.phone, receiverId: type === 'topup' ? id : workerId, receiverName: type === 'topup' ? custState.phone : empState.nama_penuh, amount, type: type === 'topup' ? 'Bulk Top-up' : 'Bulk Withdrawal', status: 'Success', timestamp: Date.now() });
        processed++;
      } catch (e) { console.error(e); }
    }
    return ok(c, { processed, total: customerIds.length });
  });
  app.post('/api/customers/reset-credentials', async (c) => {
    const { phone, platform, gameId, idPass, workerId } = await c.req.json();
    const list = await CustomerEntity.list(c.env, null, 1000);
    const target = list.items.find(cust => cust.phone === phone && cust.platform === platform);
    if (!target) return bad(c, "Customer not found");
    const cust = new CustomerEntity(c.env, target.id);
    await cust.patch({ gameId, idPass });
    await TransactionEntity.create(c.env, { id: `TXN-RESET-${Date.now()}`, senderId: workerId, senderName: 'Worker Kiosk', receiverId: target.id, receiverName: phone, amount: 0, type: 'ID Reset', status: 'Success', timestamp: Date.now() });
    return ok(c, { customer: await cust.getState() });
  });
  app.get('/api/customers/:id/dashboard', async (c) => {
    const id = c.req.param('id');
    const cust = await new CustomerEntity(c.env, id).getState();
    const txns = await TransactionEntity.list(c.env, null, 1000);
    const history = txns.items.filter(t => t.senderId === id || t.receiverId === id).sort((a,b) => b.timestamp - a.timestamp);
    return ok(c, { customer: cust, history });
  });
  app.patch('/api/customers/:id/verify', async (c) => {
    const { verified } = await c.req.json();
    const cust = new CustomerEntity(c.env, c.req.param('id'));
    await cust.patch({ isVerified: verified, lastVerifiedAt: Date.now() });
    return ok(c, { success: true });
  });
  // FRAUD & AUDIT
  app.get('/api/fraud/lookup', async (c) => {
    const q = c.req.query('query')?.toLowerCase();
    if (!q || q.length < 3) return bad(c, "Query too short");
    const customers = await CustomerEntity.list(c.env, null, 1000);
    const txns = await TransactionEntity.list(c.env, null, 1000);
    const results = customers.items.filter(cust => cust.phone.includes(q) || cust.gameId?.toLowerCase().includes(q)).map(cust => {
      const history = txns.items.filter(t => t.senderId === cust.id || t.receiverId === cust.id);
      return { ...cust, highAlertCount: history.filter(t => t.isHighAlert).length, history: history.slice(0, 5) };
    });
    return ok(c, results);
  });
  app.get('/api/transactions', async (c) => {
    const highAlert = c.req.query('highAlert') === 'true';
    const list = await TransactionEntity.list(c.env, c.req.query('cursor'), 500);
    let items = list.items;
    if (highAlert) items = items.filter(t => t.isHighAlert || t.amount >= 2000);
    return ok(c, items);
  });
  app.post('/api/transactions/:id/verify', async (c) => {
    const tx = new TransactionEntity(c.env, c.req.param('id'));
    await tx.patch({ status: 'Success', isHighAlert: false });
    return ok(c, { success: true });
  });
  app.post('/api/transactions/batch-verify', async (c) => {
    const { transactionIds } = await c.req.json();
    for (const id of transactionIds) {
      await new TransactionEntity(c.env, id).patch({ status: 'Success', isHighAlert: false });
    }
    return ok(c, { processed: transactionIds.length });
  });
  app.get('/api/stats', async (c) => {
    const agents = await AgentEntity.list(c.env, null, 1000);
    const emps = await EmployeeEntity.list(c.env, null, 1000);
    const txns = await TransactionEntity.list(c.env, null, 1000);
    const master = await new MasterEntity(c.env).getState();
    const sales = txns.items.filter(t => ['Top-up Sale', 'Bulk Top-up'].includes(t.type)).reduce((acc, t) => acc + t.amount, 0);
    return ok(c, {
      totalRevenue: sales, netProfit: sales * 0.1, activeAgents: agents.items.length + emps.items.length,
      creditsOut: agents.items.reduce((a, b) => a + b.balance, 0) + emps.items.reduce((a, b) => a + b.balance, 0),
      pendingRequests: emps.items.filter(e => e.status === 'Pending').length,
      highAlertCount: txns.items.filter(t => t.isHighAlert || t.amount >= 2000).length,
      turnover: sales, masterBalance: master.balance, retailVolume: sales
    });
  });
  app.get('/api/settings', async (c) => ok(c, await new SettingsEntity(c.env).getState()));
  app.patch('/api/settings', async (c) => {
    const body = await c.req.json();
    const settings = new SettingsEntity(c.env);
    await settings.patch(body);
    return ok(c, await settings.getState());
  });
  app.get('/api/system-logs', async (c) => {
    const list = await SystemLogEntity.list(c.env, null, 500);
    return ok(c, list.items.sort((a,b) => b.timestamp - a.timestamp));
  });
}