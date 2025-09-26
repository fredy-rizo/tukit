import { Router } from "express";
import {
  accountDelete,
  listUser,
  login,
  recoverPassword,
  register,
  updatePassword,
  updatePasswordNoCode,
  updateRoles,
  updateUser,
  verifyAccounts,
} from "../controllers/controllerUser";
import { Token } from "../middleware/tools/Token";
import { Paginate } from "../middleware/tools/Paginate";
import {
  appLimiterLogin,
  appLimiterRegister,
  resetCounters,
  blockChecker,
} from "../middleware/lib/expressLimit";
const router = Router();

router.use(resetCounters);

router.post("/register", register);

router.post("/verify-account", verifyAccounts);

router.post("/login", login);

router.post("/recovery-password", Token, recoverPassword);

router.post("/update-password/:email", Token, updatePassword);

router.post("/update-password/:emails/no-code", updatePasswordNoCode); //* Sin terminar

router.post("/update-user/:userId", Token, updateUser);

router.post("/update-role/:userId/:adminId", Token, updateRoles);

router.post("/delete/:userId/account", Token, accountDelete);

router.post("/list/:adminId/user/:pag?/:perpage?", Token, Paginate, listUser);

export default router;
