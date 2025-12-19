import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getSales, getSalesSummary, getSalesGroupedByDay } from '../services/sales.service.js';

const router = Router();

router.use(authMiddleware);

/**
 * @swagger
 * /sales:
 *   get:
 *     summary: Obtener ventas
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fecha_inicio
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio (YYYY-MM-DD)
 *         example: "2024-01-01"
 *       - in: query
 *         name: fecha_fin
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin (YYYY-MM-DD)
 *         example: "2024-01-31"
 *     responses:
 *       200:
 *         description: Lista de ventas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   amount:
 *                     type: number
 *                   date:
 *                     type: string
 *                     format: date-time
 *                   description:
 *                     type: string
 *       401:
 *         description: No autorizado
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;
    
    const sales = await getSales(
      fecha_inicio as string | undefined,
      fecha_fin as string | undefined
    );

    res.json(sales);
  } catch (error) {
    res.status(500).json({ 
      error: 'Error al obtener ventas',
      details: error instanceof Error ? error.message : 'Error desconocido'
    });
  }
});

/**
 * @swagger
 * /sales/summary:
 *   get:
 *     summary: Obtener resumen de KPIs
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     description: Retorna KPIs calculados desde la tabla DailySnapshot (Datamart). Los resultados se cachean por 5 minutos.
 *     parameters:
 *       - in: query
 *         name: fecha_inicio
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio (YYYY-MM-DD)
 *       - in: query
 *         name: fecha_fin
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Resumen de KPIs
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalVentas:
 *                   type: number
 *                   description: Total de ventas en el período
 *                 promedioVentas:
 *                   type: number
 *                   description: Promedio diario de ventas
 *                 mejorDia:
 *                   type: object
 *                   properties:
 *                     fecha:
 *                       type: string
 *                       format: date
 *                     total:
 *                       type: number
 *                 totalTransacciones:
 *                   type: integer
 *                   description: Número total de transacciones
 *       401:
 *         description: No autorizado
 */
router.get('/summary', async (req: Request, res: Response) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;
    
    const summary = await getSalesSummary(
      fecha_inicio as string | undefined,
      fecha_fin as string | undefined
    );

    res.json(summary);
  } catch (error) {
    res.status(500).json({ 
      error: 'Error al obtener resumen',
      details: error instanceof Error ? error.message : 'Error desconocido'
    });
  }
});

/**
 * @swagger
 * /sales/daily:
 *   get:
 *     summary: Obtener ventas agrupadas por día
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     description: Retorna datos de ventas agrupados por día para gráficos
 *     parameters:
 *       - in: query
 *         name: fecha_inicio
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio (YYYY-MM-DD)
 *       - in: query
 *         name: fecha_fin
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Ventas agrupadas por día
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   fecha:
 *                     type: string
 *                     format: date
 *                   total:
 *                     type: number
 *                   transacciones:
 *                     type: integer
 *                   promedio:
 *                     type: number
 */
router.get('/daily', async (req: Request, res: Response) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;
    
    const dailySales = await getSalesGroupedByDay(
      fecha_inicio as string | undefined,
      fecha_fin as string | undefined
    );

    res.json(dailySales);
  } catch (error) {
    res.status(500).json({ 
      error: 'Error al obtener ventas diarias',
      details: error instanceof Error ? error.message : 'Error desconocido'
    });
  }
});

export default router;
