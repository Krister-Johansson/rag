# Acme Industries - IT Security Policy

## Overview

This policy outlines the security requirements for all employees, contractors, and third parties accessing Acme Industries systems and data. Compliance is mandatory and violations may result in disciplinary action.

## Password Requirements

### Password Policy

- **Minimum Length:** 14 characters
- **Complexity:** Must include uppercase, lowercase, numbers, and symbols
- **Expiration:** Passwords must be changed every 90 days
- **History:** Cannot reuse last 12 passwords
- **Lockout:** Account locked after 5 failed attempts

### Multi-Factor Authentication (MFA)

MFA is required for:

- All corporate applications (Slack, Email, GitHub, etc.)
- VPN access
- Cloud console access (AWS, Azure, GCP)
- Financial systems

Approved MFA methods:

1. Authenticator apps (Authy, Google Authenticator)
2. Hardware security keys (YubiKey)
3. Push notifications via Okta Verify

## Device Security

### Company Devices

- **Encryption:** Full disk encryption required (FileVault/BitLocker)
- **Antivirus:** CrowdStrike Falcon must be installed and running
- **Updates:** Security patches must be applied within 7 days
- **Screen Lock:** Auto-lock after 5 minutes of inactivity

### Personal Devices (BYOD)

If using personal devices for work:

- Must be enrolled in Mobile Device Management (MDM)
- Separate work profile required on mobile devices
- Company reserves right to wipe work data remotely
- No jailbroken or rooted devices permitted

### Lost or Stolen Devices

Report immediately to IT Security:

- Email: <security@acme.com>
- Phone: +46 8 555 0111
- Slack: #it-security-urgent

## Network Security

### VPN Usage

- Required when accessing company resources from public networks
- Required when working from locations outside home/office
- Use only approved VPN client (GlobalProtect)

### Wi-Fi Guidelines

- Never connect to unsecured public Wi-Fi for work
- Use mobile hotspot if VPN is unavailable
- Home Wi-Fi must use WPA3 or WPA2 encryption

### Prohibited Activities

- No unauthorized network scanning or penetration testing
- No connecting unauthorized devices to corporate network
- No sharing network credentials with non-employees

## Data Classification & Handling

### Classification Levels

| Level            | Description         | Examples                        |
| ---------------- | ------------------- | ------------------------------- |
| **Public**       | No restrictions     | Marketing materials, blog posts |
| **Internal**     | Employees only      | Org charts, internal memos      |
| **Confidential** | Need-to-know basis  | Customer data, financials       |
| **Restricted**   | Strictly controlled | PII, credentials, trade secrets |

### Handling Requirements

**Confidential & Restricted Data:**

- Never store on personal devices or cloud storage
- Always encrypt when transmitting
- Delete when no longer needed
- Report any unauthorized access immediately

## Email Security

### Phishing Prevention

- Verify sender identity before clicking links
- Report suspicious emails to <security@acme.com>
- Never provide credentials via email
- Use the "Report Phishing" button in Outlook

### Email Best Practices

- Use encryption for sensitive attachments
- Avoid sending passwords or credentials via email
- Be cautious with external email addresses
- Don't auto-forward work email to personal accounts

## Software & Applications

### Approved Software

Only install software from:

- Company Software Center (self-service portal)
- Pre-approved list on IT wiki
- With explicit IT approval

### Prohibited Software

- Torrent/P2P applications
- Unauthorized remote access tools
- Cracked or pirated software
- Cryptocurrency mining software

### Browser Extensions

- Only install extensions from official stores
- Avoid extensions requesting excessive permissions
- IT may remove unapproved extensions

## Incident Reporting

### What to Report

- Suspected security breaches
- Malware or virus infections
- Lost/stolen devices
- Suspicious emails or calls
- Unauthorized access attempts
- Data exposure or leaks

### How to Report

1. **Immediate:** Contact IT Security at <security@acme.com>
2. **Urgent:** Call +46 8 555 0111 (24/7 hotline)
3. **Slack:** Post in #it-security-urgent
4. **Anonymous:** Use ethics hotline at ethics.acme.com

### Response Time

- Critical incidents: Response within 1 hour
- High priority: Response within 4 hours
- Medium/Low: Response within 24 hours

## Compliance & Training

### Required Training

- Security Awareness Training: Annual (mandatory)
- Phishing Simulation: Quarterly
- Role-specific training: As assigned

### Audit & Monitoring

- Systems may be monitored for security purposes
- Regular access reviews conducted quarterly
- Compliance audits performed annually

### Policy Violations

Violations of this policy may result in:

- Written warning
- Revocation of system access
- Termination of employment
- Legal action (in severe cases)

## Questions & Support

For security questions or concerns:

- **Email:** <security@acme.com>
- **Slack:** #it-security
- **Wiki:** wiki.acme.com/security
- **Office Hours:** Tuesdays 2-3 PM (virtual)
