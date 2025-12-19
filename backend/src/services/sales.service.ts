import { PrismaClient } from '@prisma/client';
import { cache } from '../utils/cache.js';

const prisma = new PrismaClient();

interface DailySnapshotRecord {
  id: number;
  date: Date;
  totalSales: number;
  transactionCount: number;
  averageAmount: number;
  createdAt: Date;
}

export interface SaleRecord {
  id: number;
  amount: number;
  date: Date;
  description: string | null;
}

export interface SalesSummary {
  totalVentas: number;
  promedioVentas: number;
  mejorDia: {
    fecha: string;
    total: number;
  };
  totalTransacciones: number;
}

const CACHE_KEY_PREFIX = 'sales_summary_';
const CACHE_TTL = 5 * 60 * 1000;

export async function getSales(fechaInicio?: string, fechaFin?: string): Promise<SaleRecord[]> {
  const where: { date?: { gte?: Date; lte?: Date } } = {};

  if (fechaInicio || fechaFin) {
    where.date = {};
    if (fechaInicio) {
      where.date.gte = new Date(fechaInicio);
    }
    if (fechaFin) {
      const endDate = new Date(fechaFin);
      endDate.setHours(23, 59, 59, 999);
      where.date.lte = endDate;
    }
  }

  const sales = await prisma.sale.findMany({
    where,
    orderBy: { date: 'asc' },
  });

  return sales;
}

export async function getSalesSummary(fechaInicio?: string, fechaFin?: string): Promise<SalesSummary> {
  const cacheKey = `${CACHE_KEY_PREFIX}${fechaInicio || 'all'}_${fechaFin || 'all'}`;
  
  const cached = cache.get<SalesSummary>(cacheKey);
  if (cached) {
    return cached;
  }

  const where: { date?: { gte?: Date; lte?: Date } } = {};

  if (fechaInicio || fechaFin) {
    where.date = {};
    if (fechaInicio) {
      where.date.gte = new Date(fechaInicio);
    }
    if (fechaFin) {
      const endDate = new Date(fechaFin);
      endDate.setHours(23, 59, 59, 999);
      where.date.lte = endDate;
    }
  }

  const snapshots = await prisma.dailySnapshot.findMany({
    where,
    orderBy: { date: 'asc' },
  });

  if (snapshots.length === 0) {
    const emptySummary: SalesSummary = {
      totalVentas: 0,
      promedioVentas: 0,
      mejorDia: {
        fecha: '-',
        total: 0,
      },
      totalTransacciones: 0,
    };
    cache.set(cacheKey, emptySummary, CACHE_TTL);
    return emptySummary;
  }

  let totalVentas = 0;
  let totalTransacciones = 0;
  let mejorDia = snapshots[0];

  for (const snapshot of snapshots) {
    totalVentas += snapshot.totalSales;
    totalTransacciones += snapshot.transactionCount;

    if (snapshot.totalSales > mejorDia.totalSales) {
      mejorDia = snapshot;
    }
  }

  const promedioVentas = totalVentas / snapshots.length;

  const summary: SalesSummary = {
    totalVentas: Math.round(totalVentas * 100) / 100,
    promedioVentas: Math.round(promedioVentas * 100) / 100,
    mejorDia: {
      fecha: mejorDia.date.toISOString().split('T')[0],
      total: mejorDia.totalSales,
    },
    totalTransacciones,
  };

  cache.set(cacheKey, summary, CACHE_TTL);

  return summary;
}

export async function getSalesGroupedByDay(fechaInicio?: string, fechaFin?: string) {
  const where: { date?: { gte?: Date; lte?: Date } } = {};

  if (fechaInicio || fechaFin) {
    where.date = {};
    if (fechaInicio) {
      where.date.gte = new Date(fechaInicio);
    }
    if (fechaFin) {
      const endDate = new Date(fechaFin);
      endDate.setHours(23, 59, 59, 999);
      where.date.lte = endDate;
    }
  }

  const snapshots = await prisma.dailySnapshot.findMany({
    where,
    orderBy: { date: 'asc' },
  });

  return snapshots.map((s: DailySnapshotRecord) => ({
    fecha: s.date.toISOString().split('T')[0],
    total: s.totalSales,
    transacciones: s.transactionCount,
    promedio: s.averageAmount,
  }));
}
