import { Router } from 'express';
import * as verification from '../controllers/verificationController.js';
import { ROLES } from '../constants/roles.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { decideSchema, listVerificationsSchema } from '../validators/verification.js';
import { ok } from '../utils/response.js';

/** Verification desk for self-registered hospitals and ambulances (ADMIN only). */
const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN));
router.get('/verifications/summary', asyncHandler(verification.summary));
router.get('/verifications/hospitals', validate(listVerificationsSchema), asyncHandler(verification.hospitals));
router.get('/verifications/ambulances', validate(listVerificationsSchema), asyncHandler(verification.ambulances));
router.post('/verifications/hospitals/:id', validate(decideSchema), asyncHandler(verification.decideHospital));
router.post('/verifications/ambulances/:id', validate(decideSchema), asyncHandler(verification.decideAmbulance));

/**
 * Deploy check for TRUST_PROXY: shows the IP the rate limiters key on next to the raw proxy headers.
 * `ip` should equal your own public IP; if it is a proxy/CDN address, raise TRUST_PROXY by one.
 */
router.get('/client-ip', (req, res) =>
  ok(res, {
    ip: req.ip,
    ips: req.ips,
    trustProxy: req.app.get('trust proxy') ?? false,
    remoteAddress: req.socket.remoteAddress,
    xForwardedFor: req.get('x-forwarded-for') ?? null,
    trueClientIp: req.get('true-client-ip') ?? null,
    cfConnectingIp: req.get('cf-connecting-ip') ?? null,
  })
);

export default router;
