const test = require("node:test");
const assert = require("node:assert/strict");
const { validateLogin, validateRegistration } = require("../src/validation");

test("registration trims username and normalizes email", () => {
  const result = validateRegistration({
    username: "  RiffRider  ",
    email: "  METAL@example.com ",
    password: "guitar-hero-123"
  });

  assert.deepEqual(result, {
    value: {
      username: "RiffRider",
      email: "metal@example.com",
      password: "guitar-hero-123"
    }
  });
});

test("registration rejects short usernames and passwords", () => {
  assert.match(validateRegistration({ username: "x", email: "fan@example.com", password: "12345678" }).error, /usuario/);
  assert.match(validateRegistration({ username: "Riffer", email: "fan@example.com", password: "short" }).error, /contraseña/);
});

test("registration rejects invalid email addresses", () => {
  assert.match(validateRegistration({ username: "Riffer", email: "not-an-email", password: "long-password" }).error, /correo/);
});

test("login normalizes email and rejects invalid payloads", () => {
  assert.deepEqual(validateLogin({ email: " FAN@example.com ", password: "secret" }), {
    value: { email: "fan@example.com", password: "secret" }
  });
  assert.ok(validateLogin({ email: "bad", password: "secret" }).error);
  assert.ok(validateLogin({ email: "fan@example.com", password: "" }).error);
});

test("bcrypt password length is capped at 72 UTF-8 bytes", () => {
  const result = validateRegistration({
    username: "Riffer",
    email: "fan@example.com",
    password: "ñ".repeat(37)
  });
  assert.match(result.error, /72 bytes/);
});
