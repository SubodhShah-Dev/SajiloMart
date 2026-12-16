import { Router } from "express";

import {
  getCategoryCountsHandler,
  getProductsHandler,
  getProductByIdHandler,
} from "../controllers/product.controller.js";

export const productRouter = Router();

productRouter.get("/", getProductsHandler);
productRouter.get("/categories", getCategoryCountsHandler);
productRouter.get("/:id", getProductByIdHandler);
