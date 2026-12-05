const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegistration(input = {}) {
  const username = typeof input.username === "string" ? input.username.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";

  if (username.length < 2 || username.length > 50) {
    return { error: "El nombre de usuario debe tener entre 2 y 50 caracteres." };
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 255) {
    return { error: "Introduce un correo electrónico válido." };
  }
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    return { error: "La contraseña debe tener entre 8 y 72 bytes." };
  }

  return { value: { username, email, password } };
}

function validateLogin(input = {}) {
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";

  if (!EMAIL_PATTERN.test(email) || email.length > 255 || !password || Buffer.byteLength(password, "utf8") > 72) {
    return { error: "Introduce un correo y una contraseña válidos." };
  }

  return { value: { email, password } };
}

module.exports = { validateLogin, validateRegistration };
