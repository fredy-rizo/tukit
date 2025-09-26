import { Router } from "express";
import { Token } from "../middleware/tools/Token";
import { Paginate } from "../middleware/tools/Paginate";
const router = Router();
import multer from "multer";
import path from "path";
import {
  listMyBuy,
  listMyShoppings,
  shoppingAgregate,
  updateConfirmedPayment,
  uploadImageProof,
} from "../controllers/controllerShoppingCart";

const storage = multer.diskStorage({
  destination: path.join("storage/image_pay"),
  filename: (req, file, cb) => {
    cb(null, Math.floor(Math.random() * 50) + file.originalname);
  },
});

const upload = multer({ storage }).array("image_proof");

router.post("/:productId", Token, shoppingAgregate);

router.post("/load/:shoppingCartId/voucher", Token, upload, uploadImageProof);

router.post(
  "/update-payment/:shoppingCartId/confirmed",
  Token,
  updateConfirmedPayment
);

router.post("/list-my-buy/:pag?/:perpage?", Paginate, Token, listMyBuy);

router.post(
  "/list-my-shopping/:pag?/:perpage?",
  Paginate,
  Token,
  listMyShoppings
);

export default router;
