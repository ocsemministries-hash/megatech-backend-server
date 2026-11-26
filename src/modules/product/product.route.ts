import { Router } from 'express';
import { validateQuery } from '@/middlewares/validateQuery';
import { ProductController } from './product.controller';
import { productListQuerySchema } from './product.validation';

export const productRouter = (): Router => {
  const router = Router();
  const controller = new ProductController();
  router.get('/', validateQuery(productListQuerySchema), controller.list);
  router.get('/:slug', controller.getBySlug);
  return router;
};
