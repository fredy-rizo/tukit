import jwt from "jsonwebtoken";
import { User, encryptPassword, comparePassword } from "../models/User";
import config from "../config";
import verifyAccount from "../middleware/lib/verifyAccount";
import recoveryPassword from "../middleware/lib/recoveryPassword";

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const register = async (req, res) => {
  try {
    const { userName, email, password } = req.body;

    if (!userName || !email || !password)
      return res.status(202).json({
        msj: "Completa todos los campos para continuar",
        status: false,
      });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (user)
      return res.status(202).json({
        msj: "Correo registrado. Por favor intenta con uno diferente",
        status: false,
      });

    const Password = await encryptPassword(password);
    const RoleDefault = [{ name: "Usuario", value: "1" }];
    const ActivateDefault = [{ name: "Inactivo", value: "2" }];

    const newUser = new User({
      userName,
      email,
      password: Password,
      roles: RoleDefault,
      activate: ActivateDefault,
    });

    const savedUser = await newUser.save();

    let code = "";
    for (let index = 0; index < 5; index++) {
      let character = Math.ceil(Math.random() * 5);
      code += character;
    }

    savedUser.login_code = code;
    await savedUser.save();

    res.status(200).json({
      msj: "Cuenta creada exitosamente. Te hemos enviado un código de 5 dígitos a tu correo para que verifiques tu cuenta, por favor no lo compartas",
      status: true,
      savedUser,
    });
    verifyAccount.sendMail(savedUser);
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const verifyAccounts = async (req, res) => {
  try {
    const { email, code } = req.body;

    const user = await User.findOne({ email });
    if (!user || user.login_code !== code)
      return res.status(203).json({
        msj: "Código de verificación incorrecto. Inténtalo nuevamente",
        status: false,
      });

    user.login_code_confirmed = user.login_code;
    user.activate = [{ name: "Activado", value: "1" }];
    await user.save();

    res.status(200).json({
      msj: "La cuenta ha sido confirmada.Inicia sesión",
      status: true,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || (!password && password !== ""))
      return res.status(403).json({
        msj: "Completa todos los campos para ingresar",
        status: false,
      });

    let user = await User.findOne({ email });
    if (!user)
      return res.status(203).json({
        msj: "Correo no existente. Por favor, ingresa un correo válido",
        status: false,
      });

    if (
      !user.login_code_confirmed ||
      !user.activate.some(
        (active) => active.name === "Activado" && active.value === "1"
      )
    )
      return res.status(403).json({
        msj: "Tu cuenta aún no está activa. Por favor, confirma tu cuenta utilizando el código de verificación que te hemos enviado al correo",
        status: false,
      });

    const validatePassword = await comparePassword(password, user.password);
    if (!validatePassword)
      return res.status(203).json({
        msj: "Contraseña incorrecta. Inténtalo nuevamente",
        status: false,
      });

    const token = jwt.sign(
      {
        id: user.id,
        userName: user.userName,
        email: user.email,
        roles: user.roles,
        activate: user.activate,
      },
      config.SECRET,
      {
        expiresIn: "365d",
      }
    );

    const newUser = {
      id: user.id,
      token: token,
    };

    await User.updateOne({ _id: user.id }, newUser);
    res.status(200).json({
      msj: "Bienvenido!",
      status: true,
      token,
      user: {
        id: user.id,
        userName: user.userName,
        email: user.email,
        roles: user.roles,
        activate: user.activate,
      },
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const recoverPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(203).json({
        msj: "Correo no encontrado. Por favor, ingresa un correo válido",
        status: false,
      });

    let code = "";
    for (let index = 0; index < 5; index++) {
      let character = Math.ceil(Math.random() * 5);
      code += character;
    }

    user.code_newpass = code;
    const userX = await user.save();

    res.status(200).json({
      msj: "Te hemos enviado un código de 5 dígitos a tu correo para verificar el cambio de contraseña",
      status: true,
    });

    recoveryPassword.sendMail(userX);
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const updatePassword = async (req, res) => {
  try {
    const { email } = req.params;
    const { code_confirm_pass, newPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({
        msj: "Correo no encontrado. Por favor, ingresa un correo válido",
        status: false,
      });

    if (user.code_newpass !== code_confirm_pass)
      return res.status(203).json({
        msj: "Código de verificación incorrecto. Por favor, ingresa nuevamente el código",
        status: false,
      });

    const hash = await encryptPassword(newPassword);
    user.password = hash;
    user.code_confirm_pass = code_confirm_pass;
    user.code_newpass = "";
    user.code_confirm_pass = "";
    await user.save();

    res
      .status(200)
      .json({ msj: "Contraseña actualizada correctamente", status: true });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const updatePasswordNoCode = async (req, res) => {
  try {
    const { emails } = req.params;
    const { email, newPassword, confirmNewPassword } = req.body;
    console.log(req.params);
    console.log(req.body);

    const user = await User.findOne({ emails });
    console.log(user.userName);
    console.log(user.email);

    if (!user)
      return res.status(404).json({
        msj: "Correo no encontrado. Por favor, ingresa un correo válido",
        status: false,
      });

    if (emails !== email)
      return res.status(203).json({ msj: "Sin permiso", status: false });

    if (newPassword !== confirmNewPassword)
      return res.status(203).json({
        msj: "Una de las contraseñas no coinciden. Por favor, escribela correctamente",
        status: false,
      });

    const hash = await encryptPassword(newPassword);
    user.password = hash;
    const data = await user.save();

    res
      .status(200)
      .json({
        msj: "Contraseña actualizada correctamente",
        status: true,
        data,
      });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const updateUser = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { userName } = req.body;

    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ msj: "Usuario no encontrado", status: false });

    if (userId !== user._id.toString())
      return res
        .status(403)
        .json({ msj: "No tienes permitido hacer esta función", status: false });

    if (userName) {
      user.userName = userName;
    }

    const updateUser = await user.save();
    res.status(200).json({
      msj: "Usuario actualizado correctamente",
      status: true,
      updateUser,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const updateRoles = async (req, res) => {
  try {
    const { userId, adminId } = req.params;
    const { roles } = req.body;

    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ msj: "Usuario no encontrado", status: false });

    const adminUser = await User.findById(adminId);
    if (!adminUser)
      return res
        .status(404)
        .json({ msj: "Administrador no encontrado", status: false });

    const hasAdminRoles = adminUser.roles.some(
      (role) => role.name === "admin" && role.value === "2"
    );
    if (!hasAdminRoles)
      return res
        .status(203)
        .json({ msj: "No tienes permisos para esta función", status: false });

    const updatingRoles = await User.updateOne(
      { _id: userId },
      { $set: { roles } }
    );

    res.status(200).json({
      msj: "Rol de usuario actualizado correctamente",
      status: true,
      updatingRoles,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const accountDelete = async (req, res) => {
  try {
    const userId = req.params.userId;

    const user = await User.findByIdAndDelete(userId);
    if (userId !== user._id.toString())
      return res
        .status(203)
        .json({ msj: "No tienes permisos para esta función", status: false });

    res
      .status(200)
      .json({ msj: "Cuenta eliminada correctamente", status: true });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const listUser = async (req, res) => {
  try {
    const adminId = req.params.adminId;

    const adminUser = await User.findById(adminId);

    const hasAdminRoles =
      adminUser &&
      adminUser.roles.some(
        (role) => role.name === "admin" && role.value === "2"
      );
    if (!hasAdminRoles)
      return res
        .status(203)
        .json({ msj: "No tienes permisos para esta función", status: false });

    const cant = await User.countDocuments();
    const data = await User.find()
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ createdAt: 1 });

    res.json({
      msj: "Cargando usuarios...",
      status: true,
      data,
      pagination: {
        pag: req.params.pag,
        perpage: req.body.limit,
        pags: Math.ceil(cant / req.body.limit),
      },
    });
  } catch (err) {
    res.status(500).json(err);
  }
};
