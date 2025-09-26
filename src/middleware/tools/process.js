const sharp = require("sharp");
const fs = require("fs");
import { bucket } from "../tools/cloudStorage";
import config from "../../config";
import mongoose from "mongoose";
import path from "path";

export const imageGenerate = async (files, fieldName) => {
  const images = [];
  const deleteFiles = [];

  const processingPromises = files.map(async (element) => {
    const fileExtension = path.extname(element.originalname).toLowerCase();

    const isImage = [".jpg", ".jpeg", ".png", ".webp"].includes(fileExtension);
    const isOther = [".pdf", ".rar", ".zip", ".psd", ".cdr", ".gif"].includes(
      fileExtension
    );

    const datename = new Date().toISOString().replace(/[-:.TZ]/g, "");
    const uniqueName = `${datename}_${element.originalname.replace(
      /\s/g,
      "_"
    )}`;

    if (isOther) {
      const uploadResult = await uploadImageStorage(element.path, uniqueName);
      images.push({
        _id: new mongoose.Types.ObjectId(),
        originalname: element.originalname,
        fileUrl: uploadResult.imagelink || "",
        [fieldName]: uploadResult.imagelink || "",
      });
      deleteFiles.push(element.path);
      return;
    }

    if (isImage) {
      const sizes = [
        { suffix: "lg", width: 1080, height: 1080 },
        { suffix: "md", width: 500, height: 500 },
      ];

      const outputPaths = await Promise.all(
        sizes.map(({ suffix, width, height }) => {
          const outPath = `${element.destination}/${suffix}_${uniqueName}.webp`;
          return sharp(element.path)
            .resize(width, height)
            .webp({ quality: 70 })
            .toFile(outPath)
            .then(() => ({ suffix, path: outPath }));
        })
      );

      const uploadResults = await Promise.all(
        outputPaths.map(({ suffix, path }) =>
          uploadImageStorage(path, path.split("/").pop()).then((result) => ({
            suffix,
            url: result.imagelink,
            path,
          }))
        )
      );

      const image = { _id: new mongoose.Types.ObjectId() };
      uploadResults.forEach((r) => {
        image[`url${r.suffix.charAt(0).toUpperCase()}${r.suffix.slice(1)}`] =
          r.url;
        deleteFiles.push(r.path);
      });

      image[fieldName] = image.urlLg || "";
      images.push(image);
      deleteFiles.push(element.path);
    }
  });
  await Promise.all(processingPromises);
  return { [fieldName]: images, deleteFiles };
};

export const uploadImageStorage = async (image, name) => {
  try {
    const datename =
      new Date().getFullYear() +
      new Date().getDate() +
      new Date().getMonth() +
      new Date().getHours() +
      new Date().getMinutes() +
      "-" +
      new Date().getSeconds() +
      new Date().getMilliseconds();

    const options = {
      destination: datename + name,
      metadata: {
        contentType: "image/webp",
      },
    };

    await bucket.upload(image, options);
    return {
      imagelink: `https://storage.googleapis.com/${config.NAMEGOOGLECLOUD}/${
        datename + name
      }`,
    };
  } catch (err) {
    console.error("Error al buscar directorio: ", err);
  }
};

export const deleteImages = (files) => {
  try {
    if (!files || !Array.isArray(files)) return;

    const flatFiles = files.flat();
    const deleteFiles = new Set();

    for (const element of flatFiles) {
      if (typeof element !== "string") continue;

      const normalizedPath = path.normalize(element);

      if (fs.existsSync(normalizedPath) && !deleteFiles.has(normalizedPath)) {
        fs.unlinkSync(normalizedPath);
        deleteFiles.add(normalizedPath);
      }
    }
  } catch (err) {
    console.error("Error al buscar directorio: ", err);
  }
};
