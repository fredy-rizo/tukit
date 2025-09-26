import mongoose from "mongoose";
const { Schema } = mongoose;

const productSchema = new Schema(
  {
    user: {
      _id: String,
      userName: String,
      email: String,
      roles: [{ name: String, value: String }],
      activate: [{ name: String, value: String }],
    },
    title: String,
    description: String,
    category: {
      type: String,
      enum: ["Uniforme", "Tipografía"],
      required: true,
    },
    price: { type: Number, default: 0 },
    archivoUrl: Array,
    imageUrl: Array,
    format: String,
    shirtGif: Array,
    shortsGif: Array,
    typeProduct: { type: String, enum: ["Pago", "Gratuito"], required: true },
    discount: { type: String, default: "Sin descuento" },
    discountPrice: { type: String, default: "" },
    minCant: { type: Number, default: 1 },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Product = mongoose.model("Product", productSchema);
