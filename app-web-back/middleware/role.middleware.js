/**
 * Middleware de autorización que verifica si el usuario autenticado tiene uno de los roles permitidos.
 * Se espera que `authMiddleware` se haya ejecutado previamente para poblar `req.user`.
 *
 * @param {Array<string>} allowedRoles - Un array de nombres de roles permitidos (ej. ['ADMIN', 'SUPERVISOR', 'GUARDIA']).
 * @returns {Function} - Un middleware de Express.
 */
const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.user || !req.user.user.role_name) { // Ajustado para leer req.user.user.role_name
      return res.status(403).json({ message: 'Acceso denegado. Rol de usuario no encontrado.' });
    }

    const userRole = req.user.user.role_name; // Acceder a role_name dentro del objeto user

    if (allowedRoles.includes(userRole)) {
      next(); // El usuario tiene un rol permitido, continuar
    } else {
      res.status(403).json({ message: 'Acceso denegado. No tienes los permisos necesarios para realizar esta acción.' });
    }
  };
};

module.exports = roleMiddleware;
