import express from "express";
import morgan from "morgan";
import cors from "cors";
import config from "./config";
import cookieParser from "cookie-parser";

import User from "./routes/routesUser";
import Product from "./routes/routesProduct";
import ShoppingCart from "./routes/routesShoppingCart";
import session from "express-session";
import passport from "passport";

require("./middleware/lib/passport");

const app = express();
console.log(config);

app.use(session({ secret: "cats", resave: false, saveUninitialized: true }));
app.use(passport.initialize());
app.use(passport.session());

app.get("/", (req, res) => {
  res.send('<a href="/auth/google">Autentificación</a>');
});

app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["email", "profile"] })
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    successRedirect: "/protected",
    failureRedirect: "/auth/failure",
  })
);

app.get("/protected", isLoggedIn, (req, res) => {
  res.send(`Hola ${req.user.userName}`);
});

app.get("/auth/failure", (req, res) => {
  res.send("Algo salio mal...");
});

function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect("/");
}

app.get("/", (req, res) => {
  res.send("Hola desde web backend");
  return;
});

app.set("port", config.PORT);
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
app.use(cookieParser());

app.use((req, res, next) => {
  console.log("Time:", new Date());
  next();
});

app.use("/api/user", User);
app.use("/api/product", Product);
app.use("/api/shopping-cart", ShoppingCart);

export default app;
