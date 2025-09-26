import nodemailer from "nodemailer";
import config from "../../config";

const sendMail = async (user) => {
  const htmlTempalte = `
    <!DOCTYPE html>
    <html lang="es" xmlns="http://www.w3.org/1999/xhtml">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Recuperación de cuenta</title>
        <style type="text/css">
            /* Estilos generales */
            body {
                font-family: 'Arial', sans-serif;
                margin: 0;
                padding: 0;
                -webkit-text-size-adjust: 100%;
                -ms-text-size-adjust: 100%;
                background-color: #f4f4f4;
                color: #333;
            }
            .container {
                max-width: 600px;
                margin: 20px auto;
                padding: 30px;
                background-color: #ffffff;
                border-radius: 8px;
                box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
                border: 1px solid #e0e0e0;
            }
            /* Estilos específicos para el contenido */
            .header {
                text-align: center;
                margin-bottom: 20px;
            }
            .header img {
                max-width: 150px; /* Tamaño del logo */
            }
            .confirmation {
                text-align: center;
                font-size: 24px;
                color: #2c3e50;
                margin-bottom: 20px;
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            .line {
                width: 100%;
                border-bottom: 3px solid #2c3e50; /* Grosor y color de la línea */
                margin-bottom: 20px;
            }
            .verification-code {
                text-align: center;
                font-size: 36px;
                font-weight: bold;
                color: #2c3e50;
                margin-bottom: 20px;
                background-color: #ecf0f1; /* Fondo gris claro */
                padding: 15px;
                border-radius: 8px;
                box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
                font-family: 'Arial Rounded MT', Arial, sans-serif;
            }
            .message {
                text-align: center;
                font-size: 16px;
                color: #34495e;
                margin-bottom: 20px;
            }
            .footer {
                text-align: center;
                color: #7f8c8d;
                font-size: 14px;
            }
        </style>
    </head>
    <body>
        <table width="100%" border="0" cellspacing="0" cellpadding="0">
            <tr>
                <td align="center">
                    <table class="container" border="0" cellspacing="0" cellpadding="0">
                        <tr>
                            <td>
                                <div class="header">
                                    <img src="cid:logoimagecid" alt="Logo">
                                </div>
                                <div class="confirmation font-bold">
                                    Verificación de cuenta
                                </div>
                                <div class="line"></div>
                                <div>
                                    <p style="font-size: 18px; text-align: center; margin-bottom: 20px; color: #2c3e50;">
                                        Hola ${user.userName},<br>
                                        Tu código de verificacón es:
                                    </p>
                                </div>
                                <div class="verification-code">
                                    ${user.login_code}
                                </div>
                                <div class="message">
                                    Utiliza este código para completar el proceso de verificacón de tu cuenta.
                                </div>
                                <div class="footer">
                                    Si no solicitaste este cambio, por favor ignora este mensaje.
                                </div>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
        `;

  const createTrans = () => {
    const transport = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.USER_EMAIL,
        pass: process.env.PASS_EMAIL,
      },
    });
    return transport;
  };

  const transporter = createTrans();
  const info = await transporter.sendMail({
    from: `<${config.USER_EMAIL}>`,
    to: `${user.email}`,
    subject: `Hola ${user.userName}`,
    html: htmlTempalte,
    attachments: [
      {
        filename: "logo.png",
        path: "./src/middleware/image/user.png",
        cid: "logoimagecid",
      },
    ],
  });
  console.log("Mensaje enviado al email correctamente", info.response);
  return;
};

exports.sendMail = (user) => sendMail(user);
