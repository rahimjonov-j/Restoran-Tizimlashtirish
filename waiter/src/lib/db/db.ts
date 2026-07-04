import Dexie, { type Table } from 'dexie';

export type OutboxKind = 'CREATE_ORDER' | 'ADD_ITEMS' | 'REQUEST_BILL';
export type OutboxStatus = 'pending' | 'sending' | 'failed';

export interface OutboxRow {
  localId?: number;
  uuid: string;
  kind: OutboxKind;
  payload: unknown;
  /** Only for ADD_ITEMS/REQUEST_BILL — which order this targets. */
  orderId?: string;
  createdAt: number;
  status: OutboxStatus;
  attempts: number;
  lastError?: string;
}

export interface QueryCacheRow {
  key: string;
  value: string;
  updatedAt: number;
}

class WaiterDb extends Dexie {
  outbox!: Table<OutboxRow, number>;
  queryCache!: Table<QueryCacheRow, string>;

  constructor() {
    super('waiter-offline-db');
    this.version(1).stores({
      outbox: '++localId, &uuid, status, createdAt',
      queryCache: '&key',
    });
  }
}

export const db = new WaiterDb();
