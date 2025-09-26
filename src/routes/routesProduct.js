import { Router } from "express";
const router = Router();
import { Token } from "../middleware/tools/Token";
import { Paginate } from "../middleware/tools/Paginate";
import path from "path";
import multer from "multer";
import {
  agregate,
  getAllProductsPaymentAndFree,
  getAllProductsUniAndTypo,
  getProductId,
  getSearchProductsTypography,
  getSearchProductsUniform,
  productDelete,
  productEdit,
} from "../controllers/controllerProduct";

const storage = multer.diskStorage({
  destination: path.join("storage/product"),
  filename: (req, file, cb) => {
    cb(null, Math.floor(Math.random() * 50) + file.originalname);
  },
});

const upload = multer({ storage }).fields([
  { name: "archivoUrl", maxCount: 1 },
  { name: "imageUrl", maxCount: 1 },
  { name: "shirtGif", maxCount: 1 },
  { name: "shortsGif", maxCount: 1 },
]);

router.post("/agregate", Token, upload, agregate);

router.post("/update/:productId", Token, upload, productEdit);

router.post(
  "/search-uniform/:query/:pag?/:perpage?",
  Token,
  Paginate,
  getSearchProductsUniform
);

router.post(
  "/search-typography/:query/:pag?/:perpage?",
  Token,
  Paginate,
  getSearchProductsTypography
);

router.post(
  "/get-all-products-uni-typo/:typeCategory/:pag?/:perpage?",
  Token,
  Paginate,
  getAllProductsUniAndTypo
);

router.post(
  "/get-all-products-payment-free/:paymentAndFree/:pag?/:perpage?",
  Token,
  Paginate,
  getAllProductsPaymentAndFree
);

router.post("/get/:productId/productId", Token, getProductId);

router.post("/remove/:productId", Token, productDelete);

export default router;
