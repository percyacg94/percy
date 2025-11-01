
require('dotenv').config();
const express = require('express');
const multer  = require('multer');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Multer setup (memory storage so we can attach files directly to the email)
const maxFileSize = parseInt(process.env.MAX_FILE_SIZE || (10 * 1024 * 1024), 10); // 10MB default
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxFileSize, files: 5 }
});

// Parse urlencoded form fields (for non-file forms)
app.use(express.urlencoded({ extended: true }));

// Email transport
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587", 10),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

app.post('/apply', upload.array('bank_statements', 5), async (req, res) => {
  try {
    // Build plain-text summary
    const fields = req.body || {};
    const fullName = `${fields.first_name || ''} ${fields.last_name || ''}`.trim();
    const email = fields.email || '(no email provided)';
    const phone = fields.phone || '(no phone provided)';
    const subject = `Nueva solicitud de financiamiento - ${fullName}`;

    const textBody = `
Nueva solicitud enviada desde el formulario.

[Datos personales]
Nombre: ${fullName}
SSN: ${fields.ssn || '(no proporcionado)'}
Fecha de nacimiento: ${fields.dob || ''}

[Dirección]
Calle: ${fields.street || ''}
Ciudad/Estado/ZIP: ${fields.city || ''}, ${fields.state || ''} ${fields.zip || ''}

[Residencia]
Vive: ${fields.living || ''}
Renta/Mortgage: ${fields.rent_mortgage || ''}
Tiempo en la dirección: ${fields.time_years || ''} años, ${fields.time_months || ''} meses

[Empleo]
Empresa: ${fields.employer_name || ''}
Puesto: ${fields.job_title || ''}
Teléfono trabajo: ${fields.work_phone || ''}
Ingreso: ${fields.income || ''} (${fields.income_period || ''})
Antigüedad: ${fields.emp_years || ''} años, ${fields.emp_months || ''} meses

[Contacto]
Email: ${email}
Teléfono: ${phone}

[Aviso]
Autorización: ${fields.consent ? 'Sí' : 'No'}
Origen: ${fields.hear_about || ''}
    `.trim();

    const htmlBody = `
      <h2>Nueva solicitud de financiamiento</h2>
      <p><strong>Nombre:</strong> ${fullName}</p>
      <p><strong>SSN:</strong> ${fields.ssn || '(no proporcionado)'}</p>
      <p><strong>Fecha de nacimiento:</strong> ${fields.dob || ''}</p>
      <h3>Dirección</h3>
      <p>${fields.street || ''}<br>${fields.city || ''}, ${fields.state || ''} ${fields.zip || ''}</p>
      <h3>Residencia</h3>
      <p><strong>Vive:</strong> ${fields.living || ''}<br>
      <strong>Renta/Mortgage:</strong> ${fields.rent_mortgage || ''}<br>
      <strong>Tiempo en la dirección:</strong> ${fields.time_years || ''} años, ${fields.time_months || ''} meses</p>
      <h3>Empleo</h3>
      <p><strong>Empresa:</strong> ${fields.employer_name || ''}<br>
      <strong>Puesto:</strong> ${fields.job_title || ''}<br>
      <strong>Teléfono trabajo:</strong> ${fields.work_phone || ''}<br>
      <strong>Ingreso:</strong> ${fields.income || ''} (${fields.income_period || ''})<br>
      <strong>Antigüedad:</strong> ${fields.emp_years || ''} años, ${fields.emp_months || ''} meses</p>
      <h3>Contacto</h3>
      <p><strong>Email:</strong> ${email}<br>
      <strong>Teléfono:</strong> ${phone}</p>
      <h3>Autorización</h3>
      <p><strong>Autorización:</strong> ${fields.consent ? 'Sí' : 'No'}</p>
      <h3>Archivos adjuntos</h3>
      <p>Se adjuntan estados de cuenta si fueron proporcionados.</p>
    `;

    const attachments = (req.files || []).map(f => ({
      filename: f.originalname,
      content: f.buffer,
      contentType: f.mimetype
    }));

    const info = await transporter.sendMail({
      from: process.env.FROM_EMAIL || process.env.SMTP_USER,
      to: process.env.RECIPIENT_EMAIL,
      subject,
      text: textBody,
      html: htmlBody,
      replyTo: email,
      attachments
    });

    res.status(200).json({ ok: true, messageId: info.messageId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Error enviando la solicitud.' });
  }
});

app.listen(PORT, () => {
  console.log(`Financing app running on http://localhost:${PORT}`);
});
