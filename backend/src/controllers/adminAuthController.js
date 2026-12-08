import {
  authenticateAdmin,
  buildClearSessionCookieHeader,
  buildSessionCookieHeader,
  revokeAdminSession,
} from '../services/adminAuthService.js';
import { validateAdminLoginInput } from '../validators/adminAuthValidator.js';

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
