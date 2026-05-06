import { Router } from "express";

import { receiptRouter } from "./receipt";

export const apiRouter = Router();

apiRouter.use(receiptRouter);

