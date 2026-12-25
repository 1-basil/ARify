import express from 'express';
import {
  createProduct,
  deleteProduct,
  getFile,
  getProduct,
  listProducts,
  updateProduct,
} from '../controller/productController.js';
import { uploadLimiter } from '../middleware/rateLimiters.js';
import { productFiles } from '../middleware/upload.js';
import requireAdmin from '../middleware/requireAdmin.js';
import userAuth from '../middleware/userAuth.js';

const productRouter = express.Router();

productRouter.get('/', listProducts);
productRouter.get('/files/:fileId', getFile);
productRouter.get('/:id', getProduct);
productRouter.post('/create', userAuth, requireAdmin, uploadLimiter, productFiles, createProduct);
productRouter.put('/:id', userAuth, requireAdmin, updateProduct);
productRouter.delete('/:id', userAuth, requireAdmin, deleteProduct);

export default productRouter;
