import mongoose from "mongoose";
const { Schema } = mongoose;

const ShoppingCartSchema = new Schema(
  {
    products: [
      {
        user: {
          _id: String,
          userName: String,
          email: String,
          roles: [{ name: String, value: String }],
          activate: [{ name: String, value: String }],
        },
        _id: String,
        title: String,
        category: {
          type: String,
          enum: ["Uniforme", "Tipografía"],
          required: true,
        },
        price: { type: Number, default: 0 },
        format: String,
        typeProduct: {
          type: String,
          enum: ["Pago", "Gratuito"],
          required: true,
        },
        discount: { type: String, default: "Sin descuento" },
        discountPrice: { type: String, default: "" },
        subtotal: Number,
      },
    ],
    user: {
      _id: String,
      userName: String,
      email: String,
      roles: [{ name: String, value: String }],
      activate: [{ name: String, value: String }],
    },
    total: Number,
    subtotal: Number,
    cantBuy: { type: Number, default: 1 },
    first_name_client: String,
    last_name_client: String,
    confirmed_payment: { key: Number, name: String },
    image_proof: Array,
    image_proof_date: { type: String, default: "" },
    date_payment: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

/**
 * Confirmed_payment
 * 1-Pago
 * 2-Pago pendiente
 */

export const ShoppingCart = mongoose.model("ShoppingCart", ShoppingCartSchema);
