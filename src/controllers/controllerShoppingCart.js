import { ShoppingCart } from "../models/ShoppingCart";
import { Product } from "../models/Product";
import { deleteImages, imageGenerate } from "../middleware/tools/process";
import mongoose from "mongoose";

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const shoppingAgregate = async (req, res) => {
  try {
    const { productId } = req.params;
    let { products, client } = req.body;

    let totalSum = "0";
    client.cantBuy = 1;
    for (let index = 0; index < products.length; index++) {
      const element = products[index];
      const price = element.discountPrice
        ? parseFloat(element.discountPrice)
        : parseFloat(element.price);

      const subtotal = (client.cantBuy * price).toString();
      totalSum = (parseFloat(totalSum) + parseFloat(subtotal)).toString();
      products[index].subtotal = subtotal;
      products[index].userName = products[index].title;
      products[index].id = products[index]._id;
    }

    const productX = await Product.findById(productId);
    if (!productX)
      return res
        .status(404)
        .json({ msj: "Producto no encontrado", status: false });

    const { _id, userName, email, roles, activate } = req.user;
    const newShoppingCart = new ShoppingCart({
      total: totalSum,
      subtotal: totalSum,
      first_name_client: client.first_name_client,
      last_name_client: client.last_name_client,
      products: [
        {
          user: {
            _id: productX.user._id,
            userName: productX.user.userName,
            email: productX.user.email,
            roles: productX.user.roles,
            activate: productX.user.activate,
          },
          _id: productX._id,
          title: productX.title,
          category: productX.category,
          price: productX.price,
          format: productX.format,
          typeProduct: productX.typeProduct,
          discount: productX.discount,
          discountPrice: productX.discountPrice,
          subtotal: productX.subtotal,
        },
      ],
      user: {
        _id,
        userName,
        email,
        roles,
        activate,
      },
    });

    const savedBuy = await newShoppingCart.save();
    res.status(200).json({
      msj: "Compra registrada. Para confirmar el producto, debe cargar el justificante de pago",
      status: true,
      savedBuy,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const uploadImageProof = async (req, res) => {
  try {
    const date = new Date();
    const date_proof =
      date.getFullYear() + "_" + (date.getMonth() + 1) + "_" + date.getDate();
    const { shoppingCartId } = req.params;

    const shoppingCartX = await ShoppingCart.findById(shoppingCartId);
    if (!shoppingCartX)
      return res.status(404).json({ msj: "No encontrado", status: false });

    if (req.user._id.toString() !== shoppingCartX.user._id.toString())
      return res
        .status(203)
        .json({ msj: "No tienes permisos para esta función", status: false });

    const { image_proof, deleteFiles } = await imageGenerate(
      req.files,
      "image_proof"
    );
    deleteImages(deleteFiles);

    const newShoppingCartProof = await ShoppingCart.findOneAndUpdate(
      { _id: shoppingCartId },
      {
        image_proof,
        image_proof_date: date_proof,
      },
      { new: true }
    );

    return res.status(200).json({
      msj: "Exelente!. En estos momentos su pago será válido, danos un momento",
      status: true,
      newShoppingCartProof,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const updateConfirmedPayment = async (req, res) => {
  try {
    const shoppingCartId = req.params.shoppingCartId;
    const ownerId = req.user._id;
    const { confirmed_payment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(shoppingCartId)) {
      return res.status(400).json({ msj: "ID no válido", status: false });
    }

    const shoppingCarts = await ShoppingCart.findById(shoppingCartId);
    if (!shoppingCarts)
      return res
        .status(404)
        .json({ msj: "Carrito no encontrado", status: false });

    const shoppingCartIndex = shoppingCarts.products.findIndex(
      (product) => product.user._id.toString() === ownerId.toString()
    );
    if (shoppingCartIndex === -1)
      return res
        .status(403)
        .json({ msj: "No tienes permisos para esta función", status: false });

    if (confirmed_payment.key === 1 && confirmed_payment.name === "Pago") {
      const product = shoppingCarts.products[shoppingCartIndex];
      await ShoppingCart.findOneAndUpdate(
        { _id: product._id },
        { $inc: { minCant: -shoppingCarts.cantBuy } }
      );
    }

    const paymentConfirmed = await ShoppingCart.updateOne(
      { _id: shoppingCartId },
      { $set: { confirmed_payment } }
    );
    res.status(200).json({
      msj: "Compra validada correctamente",
      status: true,
      paymentConfirmed,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const listMyBuy = async (req, res) => {
  try {
    const userId = req.user._id;
    const cant = await ShoppingCart.find({
      "user._id": userId,
    }).countDocuments();
    ShoppingCart.find({ "user._id": userId })
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ _id: -1 })
      .then((data) =>
        res.status(200).json({
          msj: "Cargando mis compras",
          status: true,
          data,
          pagination: {
            pag: req.params.pag,
            perpage: req.body.limit,
            pags: Math.ceil(cant / req.body.limit),
          },
        })
      )
      .catch((err) =>
        res
          .status(203)
          .json({ msj: "Error al cargar mis compras", status: false, err })
      );
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const listMyShoppings = async (req, res) => {
  try {
    const userId = req.user._id;
    const cant = await ShoppingCart.find({
      "products.user._id": userId,
    }).countDocuments();
    ShoppingCart.find({ "products.user._id": userId })
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ _id: -1 })
      .then((data) =>
        res.status(200).json({
          msj: "Cargando mis ventas",
          status: true,
          data,
          pagination: {
            pag: req.params.pag,
            perpage: req.body.limit,
            pags: Math.ceil(cant / req.body.limit),
          },
        })
      )
      .catch((err) =>
        res
          .status(203)
          .json({ msj: "Error al cargar mis ventas", status: false, err })
      );
  } catch (err) {
    res.status(500).json(err);
  }
};
