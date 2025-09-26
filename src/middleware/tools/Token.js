import jwt from "jsonwebtoken";
import config from "../../config";
import { User } from "../../models/User";

export const Token = async (req, res, next) => {
  try {
    const token = req.headers["token-access"];

    if (!token)
      return res.status(403).json({ msj: "Sin token", status: false });

    const decoded = jwt.verify(token, config.SECRET);

    const user = await User.findById(decoded.id);
    if (!user)
      return res.status(404).json({ msj: "Sin usuario", status: false });

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ msj: "Token inexistente", status: false });
  }
};
