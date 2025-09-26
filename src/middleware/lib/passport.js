import passport from "passport";
const GoogleStragey = require("passport-google-oauth20").Strategy;
import config from "../../config";
require("dotenv").config();
import { User } from "../../models/User";
import jwt from "jsonwebtoken";

passport.use(
  new GoogleStragey(
    {
      clientID: config.CLIENT_ID,
      clientSecret: config.CLIENT_SECRET,
      callbackURL: config.CLIENT_URL,
    },
    async (profile, done) => {
      try {
        let user = await User.findOne({ googleId: profile.id });

        if (user) {
          const token = jwt.sign({ id: user.id }, config.SECRET, {
            expiresIn: "365",
          });
          user.token = token;
          await user.save();
          return done(null, user);
        } else {
          let code = "";
          for (let index = 0; index < 5; index++) {
            code += Math.floor(Math.random() * 5);
          }

          user = new User({
            googleId: profile.id,
            userName: profile.displayName,
            email: profile.emails[0].value,
            roles: [{ name: "Usuario", value: "1" }],
            activate: [{ name: "Activado", value: "1" }],
            login_code: code,
            login_code_confirmed: code,
            token: jwt.sign({ id: profile.id }, config.SECRET, {
              expiresIn: "365d",
            }),
          });
          await user.save();
          return done(null, user);
        }
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});
