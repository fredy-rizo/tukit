import { deleteImages, imageGenerate } from "../middleware/tools/process";
import { Product } from "../models/Product";

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const agregate = async (req, res) => {
  try {
    const isAdminLevel2 = req.user.roles?.some(
      (role) => role.name === "admin" && role.value === "2"
    );
    if (!isAdminLevel2)
      return res.status(203).json({
        msj: "No estás autorizado para agregar productos",
        status: false,
      });

    const { title, description, category, price, format, typeProduct } =
      req.body;

    if (!title || !category || !price || !format || !typeProduct)
      return res
        .status(203)
        .json({ msj: "Completa todos los campos", status: false });

    const files = req.files || {};

    const [archivoInfo, imageInfo, shirtInfo, shortsInfo] = await Promise.all([
      imageGenerate(files.archivoUrl || [], "archivoUrl"),
      imageGenerate(files.imageUrl || [], "imageUrl"),
      imageGenerate(files.shirtGif || [], "shirtGif"),
      imageGenerate(files.shortsGif || [], "shortsGif"),
    ]);

    const archivoUrl = archivoInfo?.archivoUrl || [];
    const imageUrl = imageInfo?.imageUrl || [];
    const shirtGif = shirtInfo?.shirtGif || [];
    const shortsGif = shortsInfo?.shortsGif || [];

    const deleteArchivoUrl = archivoInfo?.deleteFiles || [];
    const deleteImageUrl = imageInfo?.deleteFiles || [];
    const deleteShirtGif = shirtInfo?.deleteFiles || [];
    const deleteShortsGif = shortsInfo?.deleteFiles || [];

    deleteImages([
      ...deleteArchivoUrl,
      ...deleteImageUrl,
      ...deleteShirtGif,
      ...deleteShortsGif,
    ]);

    const { _id, userName, email, roles, activate } = req.user;
    const newProduct = new Product({
      title,
      description,
      category,
      price,
      format,
      typeProduct,
      user: { _id, userName, email, roles, activate },
      archivoUrl,
      imageUrl,
      shirtGif,
      shortsGif,
    });

    newProduct
      .save()
      .then((data) => {
        res.json({
          msj: `${category} creada correctamente`,
          status: true,
          data,
        });
      })
      .catch((err) => {
        res.json({
          msj: `Error al subir ${category}, intentalo nuevamente`,
          status: false,
          err,
        });
      });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const productEdit = async (req, res) => {
  try {
    const { productId } = req.params;
    const {
      title,
      description,
      price,
      category,
      format,
      typeProduct,
      discount,
    } = req.body;

    const productX = await Product.findById(productId);
    if (!productX)
      return res
        .status(404)
        .json({ msj: "Producto no encontrado", status: false });

    const isAdminLevel2 = req.user.roles?.some(
      (role) => role.name === "admin" && role.value === "2"
    );
    if (!isAdminLevel2)
      return res.status(203).json({
        msj: "No estás autorizado para agregar productos",
        status: false,
      });

    let archivoUrl = productX.archivoUrl;
    let imageUrl = productX.imageUrl;
    let shirtGif = productX.shirtGif;
    let shortsGif = productX.shortsGif;
    let deleteFiles = [];

    //TODO -> Ejecutar procesamiento en paralelo
    const [archivoRes, imageRes, shirtRes, shortRes] = await Promise.all([
      req.files?.archivoUrl?.length
        ? imageGenerate([req.files.archivoUrl[0]], "archivoUrl")
        : null,
      req.files?.imageUrl?.length
        ? imageGenerate([req.files.imageUrl[0]], "imageUrl")
        : null,
      req.files?.shirtGif?.length
        ? imageGenerate([req.files.shirtGif[0]], "shirtGif")
        : null,
      req.files?.shortsGif?.length
        ? imageGenerate([req.files.shortsGif[0]], "shortsGif")
        : null,
    ]);

    if (archivoRes?.archivoUrl?.length) {
      if (archivoUrl) deleteFiles.push(archivoUrl);
      archivoUrl = archivoRes.archivoUrl[0];
      deleteFiles = deleteFiles.concat(archivoRes.deleteFiles || []);
    }

    if (imageRes?.imageUrl?.length) {
      imageUrl = imageRes.imageUrl[0];
      deleteFiles = deleteFiles.concat(imageRes.deleteFiles || []);
    }

    if (shirtRes?.shirtGif?.length) {
      shirtGif = shirtRes.shirtGif[0];
      deleteFiles = deleteFiles.concat(shirtRes.deleteFiles || []);
    }

    if (shortRes?.shortsGif?.length) {
      shortsGif = shortRes.shortsGif[0];
      deleteFiles = deleteFiles.concat(shortRes.deleteFiles || []);
    }

    if (deleteFiles.length > 0) {
      deleteImages(deleteFiles);
    }

    const updateData = {
      title,
      description,
      category,
      price,
      format,
      typeProduct,
      discount,
    };

    if (archivoUrl && archivoUrl !== productX.archivoUrl) {
      updateData.archivoUrl = archivoUrl;
    }

    if (imageUrl && imageUrl !== productX.imageUrl) {
      updateData.imageUrl = imageUrl;
    }

    if (shirtGif && shirtGif !== productX.shirtGif) {
      updateData.shirtGif = shirtGif;
    }

    if (shortsGif && shortsGif !== productX.shortsGif) {
      updateData.shortsGif = shortsGif;
    }

    //TODO -> Descuento en productos
    if (
      typeof discount === "string" &&
      !isNaN(parseFloat(discount)) &&
      isFinite(price)
    ) {
      const discountPercentage = parseFloat(discount);
      const discountedPrices = price * (1 - discountPercentage / 100);
      updateData.discountPrice = discountedPrices;
    }

    await Product.updateOne({ _id: productId }, { $set: updateData });

    const productUpdate = await Product.findById(productId);
    res.status(200).json({
      msj: "Producto actualizado correctamente",
      status: true,
      productUpdate,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const getSearchProductsUniform = async (req, res) => {
  try {
    const query = req.params.query;
    const { typeProduct } = req.body;

    const filter = {
      title: { $regex: query, $options: "i" },
      category: "Uniforme",
      typeProduct: typeProduct,
    };

    const cant = await Product.countDocuments(filter);
    const data = await Product.find(filter)
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ _id: -1 });

    res.status(200).json({
      msj: "Cargando uniformes...",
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

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const getSearchProductsTypography = async (req, res) => {
  try {
    const query = req.params.query;
    const { typeProduct } = req.body;

    const filter = {
      title: { $regex: query, $options: "i" },
      category: "Tipografia",
      typeProduct: typeProduct,
    };

    const cant = await Product.countDocuments(filter);
    const data = await Product.find(filter)
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ _id: -1 });

    res.status(200).json({
      msj: "Cargando tipografías...",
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

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const getAllProductsUniAndTypo = async (req, res) => {
  try {
    const typeCategory = req.params.typeCategory;

    let filter = {};

    if (typeCategory > 0) {
      filter = {
        category: "Uniforme",
      };
    } else {
      filter = {
        category: "Tipografía",
      };
    }

    const products = await Product.find(filter)
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ _id: -1 });

    const cant = await Product.countDocuments();

    res.status(200).json({
      msj: "Cargando productos...",
      status: true,
      data: products,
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

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const getAllProductsPaymentAndFree = async (req, res) => {
  try {
    const paymentAndFree = req.params.paymentAndFree;

    let filter = {};

    if (paymentAndFree > 0) {
      filter = {
        typeProduct: "Pago",
      };
    } else {
      filter = {
        typeProduct: "Gratuito",
      };
    }

    const products = await Product.find(filter)
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ _id: -1 });

    const cant = await Product.countDocuments();

    res.status(200).json({
      msj: "Cargando productos...",
      status: true,
      data: products,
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

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const getProductId = async (req, res) => {
  try {
    const { productId } = req.params;
    Product.findById(productId)
      .then((data) =>
        res.status(200).json({
          msj: "Cargando producto...",
          status: true,
          Product,
          data,
        })
      )
      .catch((err) =>
        res.status(203).json({
          msj: "Error al cargar producto",
          status: false,
          err,
        })
      );
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const productDelete = async (req, res) => {
  try {
    const { productId } = req.params;

    const productX = await Product.findById(productId);
    if (!productX)
      return res
        .status(404)
        .json({ msj: "Producto no encontrado", status: false });

    const isAdminLevel2 = req.user.roles?.some(
      (role) => role.name === "admin" && role.value === "2"
    );
    if (!isAdminLevel2)
      return res.status(203).json({
        msj: "No estás autorizado para agregar productos",
        status: false,
      });

    const removeProduct = await Product.deleteOne({ _id: productId });
    res.status(200).json({
      msj: "Producto eliminado correctamente",
      status: false,
      removeProduct,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};
