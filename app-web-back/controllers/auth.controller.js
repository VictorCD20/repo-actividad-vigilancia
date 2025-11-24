const User = require('../models/users.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;

/**
 * @route POST /api/auth/login
 * @desc Autentica a un usuario y devuelve un token JWT.
 * @access Public
 */
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findByEmail(email);

    if (!user) {
      return res.status(400).json({ message: 'Credenciales inválidas.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: 'Credenciales inválidas.' });
    }

    if (!user.is_active) {
      return res.status(403).json({ message: 'Tu cuenta está inactiva. Contacta al administrador.' });
    }

    const payload = {
      user: {
        id: user.id,
        role_id: user.role_id,
        role_name: user.role_name, // Incluir el nombre del rol para role.middleware
        email: user.email,
        full_name: user.full_name,
      },
    };

    jwt.sign(
      payload,
      JWT_SECRET,
      { expiresIn: '1h' }, // Token expira en 1 hora
      (err, token) => {
        if (err) throw err;
        res.json({ token, role: user.role_name });
      }
    );
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Error en el servidor');
  }
};
