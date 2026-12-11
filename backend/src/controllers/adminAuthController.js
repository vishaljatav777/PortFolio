import {
  authenticateAdmin,
  buildClearSessionCookieHeader,
  buildSessionCookieHeader,
  changeAdminPassword,
  revokeAdminSession,
  revokeAllAdminSessions,
} from '../services/adminAuthService.js';
import {
  validateAdminLoginInput,
  validateChangePasswordInput,
} from '../validators/adminAuthValidator.js';

export async function loginAdmin(req, res, next) {
  try {
    const { email, password } = validateAdminLoginInput(req.body);
    const userAgent = req.get('user-agent') || '';
    const ipAddress = req.ip || '';

    const result = await authenticateAdmin({
      email,
      password,
      userAgent,
      ipAddress,
    });

    res.setHeader('Set-Cookie', buildSessionCookieHeader(result.rawSessionToken));
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      success: true,
      data: {
        admin: result.admin,
        csrfToken: result.csrfToken,
        expiresAt: result.expiresAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getCurrentAdmin(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    success: true,
    data: {
      admin: req.admin,
      csrfToken: req.adminCsrfToken,
      expiresAt: req.adminSession?.expiresAt || null,
    },
  });
}

export async function logoutAdmin(req, res, next) {
  try {
    await revokeAdminSession(req.adminSession?._id, req.admin?.id);
    res.setHeader('Set-Cookie', buildClearSessionCookieHeader());
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      success: true,
      message: 'Signed out cleanly.',
    });
  } catch (error) {
    next(error);
  }
}

export async function changeAdminPasswordController(req, res, next) {
  try {
    const { currentPassword, newPassword } = validateChangePasswordInput(req.body);
    const result = await changeAdminPassword({
      adminId: req.admin?.id,
      currentPassword,
      newPassword,
      userAgent: req.get('user-agent') || '',
      ipAddress: req.ip || '',
    });

    res.setHeader('Set-Cookie', buildSessionCookieHeader(result.rawSessionToken));
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      success: true,
      message: 'Password updated and prior sessions revoked.',
      data: {
        admin: result.admin,
        csrfToken: result.csrfToken,
        expiresAt: result.expiresAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function revokeAllAdminSessionsController(req, res, next) {
  try {
    await revokeAllAdminSessions(req.admin?.id);
    res.setHeader('Set-Cookie', buildClearSessionCookieHeader());
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      success: true,
      message: 'All active admin sessions have been revoked.',
    });
  } catch (error) {
    next(error);
  }
}
