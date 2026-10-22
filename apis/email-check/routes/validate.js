const express = require('express');
const validator = require('validator');
const { body, validationResult } = require('express-validator');
const apiKeyAuth = require('../middleware/apiKeyAuth');
const { isDisposable, isRoleAccount, suggestDomain } = require('../utils/lists');
const { hasMxRecord } = require('../utils/mxCheck');

const router = express.Router();

// POST /validate
router.post(
  '/',
  apiKeyAuth,
  [body('email').notEmpty().withMessage('email is required')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const email = req.body.email.trim().toLowerCase();
    const formatValid = validator.isEmail(email);

    if (!formatValid) {
      return res.json({
        email,
        format_valid: false,
        disposable: null,
        role_account: null,
        has_mx: null,
        suggestion: null,
        score: 0,
        recommendation: 'reject',
      });
    }

    const [localPart, domain] = email.split('@');
    const disposable = isDisposable(domain);
    const roleAccount = isRoleAccount(localPart);
    const suggestion = suggestDomain(domain);
    const hasMx = await hasMxRecord(domain);

    // Simple scoring: start at 100, deduct for each risk signal.
    let score = 100;
    if (disposable) score -= 50;
    if (roleAccount) score -= 15;
    if (!hasMx) score -= 60;
    if (suggestion) score -= 10;
    score = Math.max(0, score);

    let recommendation = 'accept';
    if (!hasMx || disposable) recommendation = 'reject';
    else if (roleAccount || suggestion) recommendation = 'review';

    res.json({
      email,
      format_valid: true,
      disposable,
      role_account: roleAccount,
      has_mx: hasMx,
      suggestion: suggestion ? `Did you mean ${localPart}@${suggestion}?` : null,
      score,
      recommendation,
    });
  }
);

module.exports = router;
