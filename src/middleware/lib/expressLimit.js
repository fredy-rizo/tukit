import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { BlockedIp } from "../../models/BlockedIp";

const attemps = new Map();
const blockTimes = new Map();
const requestCounts = new Map();

const getRemainigTime = (ip) => {
  const blockTime = blockTimes.get(ip);
  if (!blockTime) return 0;
  const remainingTime = blockTime - Date.now();
  return remainingTime > 0 ? remainingTime : 0;
};

export const appLimiterLogin = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 5,
  handler: (req, res) => {
    const ip = req.ip;
    const attempsCount = attemps.get(ip) || 0;

    const remainingTime = getRemainigTime(ip);
    if (remainingTime > 0) {
      res.setHeader("Retry-After", Math.ceil(remainingTime / 1000));
      return res.status(429).json({
        msj: `Aún no puedes intentarlo, debes esperar ${Math.ceil(
          remainingTime / 60000
        )} minutos`,
      });
    }

    attemps.set(ip, attempsCount + 1);
    const nextWindowMs = (5 + attempsCount * 5) * 60 * 1000;
    Date.now() + nextWindowMs;

    res.setHeader("Retry-After", nextWindowMs / 1000);
    res.status(429).json({
      msj: `Demasiadas solicitudes. Podras volver a intentarlo en ${
        nextWindowMs / 60000
      } minutos`,
    });
  },
  keyGenerator: ipKeyGenerator,
  standardHeaders: true,
  legacyHeaders: false,
});

const TOTAL_LIMIT = 5;

const appLimiterRegister = rateLimit({
  max: Infinity,
  handler: async (req, res) => {
    const ip = ipKeyGenerator(req);
    console.log("IP", ip, "ip");

    const deviceId = req.cookies.deviceId || "unknow";
    console.log("deviceId", deviceId, "deviceId");

    const email = req.body?.email || "no-email";
    console.log("email", email, "email");

    const key = `${ip}-${deviceId}`;
    console.log("key", key, "key");

    const entry = requestCounts.get(key) || { count: 0, emails: [] };
    entry.count += 1;
    if (entry.emails.length >= 5) entry.emails.shift();
    entry.emails.push(email);
    requestCounts.set(key, entry);

    if (entry.count >= TOTAL_LIMIT) {
      try {
        const alreadyBlocked = await BlockedIp.findOne({ ip, deviceId });
        if (!alreadyBlocked) {
          await BlockedIp.create({
            ip,
            deviceId,
            email,
            emailsIntentados: entry.emails,
            blockTime: new Date(),
          });
        }

        return res.status(403).json({
          msj: "Tu dispositivo ha sido bloqueado por multiples intentos",
        });
      } catch (err) {
        console.error("Error al bloquear: ", err);
        return res.status(500).json({ msj: "Error al procesar el bloqueo" });
      }
    }

    return res.status(429).json({
      msj: `Intento ${entry.count}/${TOTAL_LIMIT}`,
    });
  },
  keyGenerator: (req) =>
    `${ipKeyGenerator(req)}-${req.cookies.deviceId || "unknow"}`,
});
const requestHandler = async (req, res, next) => {
  const ip = req.ip;
  const deviceId = req.cookies.deviceId;
  const requestCountKey = `${ip}-${deviceId}`;

  const requestCount = requestCounts.get(requestCountKey) || 0;
  if (requestCount > TOTAL_LIMIT) {
    return res.status(403).json({
      msj: "Tu dispositivo esta bloqueado permamentemente por intento de vulneracion a nuestros sistemas",
    });
  }
  next();
};

const blockCheckMiddleware = async (req, res, next) => {
  const ip = req.ip;
  const deviceId = req.cookies.deviceId;

  try {
    const blockedIp = await BlockedIp.findOne({ ip, deviceId });
    if (blockedIp) {
      return res.status(403).json({
        msj: "Tu dispositivo esta bloqueado por intento de vulneracion a nuestros sistemas",
      });
    }
    next();
  } catch (err) {
    console.error("Error. Verificando el bloqueo: ", err);
    res.status(500).json({
      msj: "Error del servidor. Intentalo mas tarde",
    });
  }
};

const resetMiddleware = (req, res, next) => {
  const now = Date.now();

  requestCounts.forEach((_, key) => {
    const blockTime = blockTimes.get(key);
    if (now - blockTime > WINDOW_MS) {
      requestCounts.delete(key);
      blockTimes.delete(key);
    }
  });
  next();
};

export { appLimiterRegister };
export const blockChecker = blockCheckMiddleware;
export const requestChecker = requestHandler;
export const resetCounters = resetMiddleware;

// const createRateLimiter = () =>
//   rateLimit({
//     // windowMs: WINDOW_MS,
//     max: TOTAL_LIMIT,
//     handler: async (req, res) => {
//       const ip = req.ip;
//       const { email } = req.body;
//       const deviceId = req.cookies.deviceId;
//       const requestCountKey = `${ip}-${deviceId}`;

//       const requestCount = (requestCounts.get(requestCountKey) || 0) + 1;
//       requestCounts.set(requestCountKey, requestCount);

//       if (requestCount > TOTAL_LIMIT) {
//         try {
//           const blockedUser = await BlockedIp.findOne({ ip, deviceId });
//           if (!blockedUser) {
//             await BlockedIp.create({
//               ip,
//               deviceId,
//               email,
//               blockTime: new Date(),
//             });
//             return res.status(403).json({
//               msj: "Has alcanzado el limite de solicitudes. Tu dispositivo ha sido bloqueado permamentemente",
//             });
//           }

//           return res.status(403).json({
//             msj: "Tu dispositivo esta bloqueado permamentemente por intentar vulnerar nuestro sistama",
//           });
//         } catch (err) {
//           console.error("Error al bloquear usuario: ", err);
//           return res
//             .status(500)
//             .json({ msj: "Error al procesar la solicitud de bloqueo" });
//         }
//       }

//       if (requestCount === TOTAL_LIMIT) {
//         return res.status(429).json({
//           msj: "Has hecho muchas solicitudes. Te quedan 3 intentos antes de q su dispositivo sea bloqueado",
//         });
//       }

//       res.status(429).json({
//         msj: "Demasiados intentos.Tu dispositivo sera bloqueado en la siguiente solicitud",
//       });
//     },
//     keyGenerator: (req) =>
//       `${ipKeyGenerator(req)}-${req.cookies.deviceId || "unknow"}`,
//     standardHeaders: false,
//     legacyHeaders: false,
//   });
