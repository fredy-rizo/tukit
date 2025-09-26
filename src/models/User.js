import mongoose from "mongoose";
import bcrypt from "bcrypt";
const { Schema } = mongoose;

const UserSchema = new Schema(
  {
    googleId: { type: String, default: "" },
    token: { type: String, default: "" },
    userName: String,
    email: { type: String, lowercase: true },
    password: { type: String, default: "" },
    roles: [{ name: String, value: String }],
    activate: [{ name: String, value: String }],
    login_code: { type: String, default: "" }, //? Codigo inicio de sesion
    login_code_confirmed: { type: String, default: "" }, //? Confirmacion codigo inicio de sesion
    code_newpass: { type: String, default: "" }, //? Codigo para cambio de contraseña
    code_confirm_pass: { type: String, default: "" }, //? Confirmacion de codigo para cambio de contraseña
  },
  { timestamps: true }
);

/**
 * activate user
 * 1 = usuario activo
 * 2 = usuario inactivo
 */

/**
 * roles
 * 1 = Usuario
 * 2 = Admin
 */

export const encryptPassword = async (password) => {
  const pass = password.toString();
  return await bcrypt.hash(pass, parseInt(10));
};

export const comparePassword = async (password, receivedPassword) => {
  return await bcrypt.compare(password, receivedPassword);
};

export const User = mongoose.model("User", UserSchema);
