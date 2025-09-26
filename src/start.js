// index.js (RAÍZ del proyecto)
require("@babel/register")({
  extensions: [".js"],
  ignore: [/node_modules/],
});
require("./app");
