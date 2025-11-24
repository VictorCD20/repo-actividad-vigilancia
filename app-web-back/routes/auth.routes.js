const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

/**
 * @route POST /api/auth/login
 * @desc Autentica a un usuario y devuelve un token JWT.
 * @access Public
 */
router.post('/login', authController.login);

module.exports = router;
