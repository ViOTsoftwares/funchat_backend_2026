import mongoose from "mongoose";
import { connectDB } from "./src/config/DB.js";
import { hashPassword } from "./src/lib/bcrypt.js";
import { seedDefaultCMS } from "./src/controllers/cms.js";
import {
  AdminModel,
  CMSModel,
  EmailTemplateModel,
  SettingModel,
} from "./src/models/index.js";

const DEFAULT_ADMIN = {
  username: process.env.SEED_ADMIN_USERNAME || "Super Admin",
  email: (process.env.SEED_ADMIN_EMAIL || "admin@funchat.com").trim().toLowerCase(),
  password: process.env.SEED_ADMIN_PASSWORD || "Admin@123",
  role: "superadmin",
  restriction: [],
};

const DEFAULT_SETTINGS = {
  title: process.env.SEED_SITE_TITLE || "FunChat",
  project: "FunChat 2026",
  client: "FunChat",
  email: process.env.SEED_SUPPORT_EMAIL || "support@funchat.com",
  phone: "",
  address: "",
  logo: "",
  linkedinlink: "",
  xlink: "",
  instagramlink: "",
  facebooklink: "",
  featureControl: {
    chat: "live",
    video: "live",
    community: "live",
    game: "live",
  },
  communityImageUpload: {
    enabled: true,
    maxFileSizeMB: 5,
  },
};

const DEFAULT_EMAIL_TEMPLATES = [
  {
    identifier: "OTP_VERIFICATION",
    subject: "Your ##COMPANY_NAME## Verification Code",
    content: `
      <table style="margin: 0; padding: 40px 20px; background-color: #f3f5f7;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td align="center">
<table style="max-width: 600px; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.05);" border="0" width="600" cellspacing="0" cellpadding="0"><!-- Header -->
<tbody>
<tr>
<td style="background: #111827; padding: 32px;" align="center">
<div style="font-family: Arial,Helvetica,sans-serif; font-size: 28px; font-weight: bold; color: #ffffff;">##COMPANY_NAME##</div>
</td>
</tr>
<!-- Body -->
<tr>
<td style="padding: 48px 40px; font-family: Arial,Helvetica,sans-serif;">
<h1 style="margin: 0 0 20px; color: #111827; font-size: 30px; font-weight: bold;">Verify Your Identity</h1>
<p style="margin: 0 0 20px; color: #4b5563; font-size: 16px; line-height: 26px;">Hello <strong>##USER_NAME##</strong>,</p>
<p style="margin: 0 0 30px; color: #4b5563; font-size: 16px; line-height: 26px;">We received a request to verify access to your <strong>##COMPANY_NAME##</strong> account. Use the verification code below to continue securely.</p>
<p style="margin: 0 0 30px; color: #4b5563; font-size: 16px; line-height: 26px;">We received a request to verify your account. Use the verification code below to continue securely.</p>
<!-- OTP Card -->
<table border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td align="center">
<table style="background: #f8fafc; border: 1px solid #e5e7eb; border-radius: 14px; width: 450px;" border="0" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="padding: 28px 40px;" align="center">
<div style="font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 1px; font-family: Arial,sans-serif; margin-bottom: 12px;">One-Time Password</div>
<div style="font-size: 42px; font-weight: bold; letter-spacing: 10px; color: #111827; font-family: Arial,sans-serif;">##OTP_CODE##</div>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
</tbody>
</table>
<p style="margin-top: 30px; text-align: center; color: #374151; font-size: 15px; line-height: 24px;">This verification code will expire in <strong>##EXPIRY_MINUTES## minutes</strong>.</p>
<!-- Security Notice -->
<table style="margin-top: 32px;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 18px; border-radius: 8px;">
<p style="margin: 0; color: #1f2937; font-size: 14px; line-height: 22px; font-family: Arial,sans-serif;"><strong>Security Notice:</strong> Never share this code with anyone. ##COMPANY_NAME## will never ask for your OTP by email, phone, or chat.</p>
</td>
</tr>
</tbody>
</table>
<p style="margin-top: 32px; color: #4b5563; font-size: 15px; line-height: 24px;">If you did not request this verification code, you can safely ignore this email. Your account remains secure and no further action is required.</p>
<p style="margin-top: 32px; color: #6b7280; font-size: 14px; line-height: 22px;">Need assistance? <a style="color: #2563eb; text-decoration: none;" href="mailto:##SUPPORT_EMAIL##"> Contact Support </a></p>
</td>
</tr>
<!-- Footer -->
<tr>
<td style="background: #f9fafb; border-top: 1px solid #e5e7eb; padding: 24px; text-align: center;">
<p style="margin: 0; color: #6b7280; font-size: 12px; line-height: 20px; font-family: Arial,sans-serif;">&copy; ##CURRENT_YEAR## ##COMPANY_NAME##. All rights reserved.</p>
<p style="margin-top: 8px; color: #9ca3af; font-size: 12px; line-height: 18px; font-family: Arial,sans-serif;">This is an automated security email. Please do not reply.</p>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
</tbody>
</table>
    `.trim(),
  },
];

async function seedAdmin(forceReset) {
  const existing = await AdminModel.findOne({ email: DEFAULT_ADMIN.email });

  if (existing) {
    if (forceReset) {
      existing.username = DEFAULT_ADMIN.username;
      existing.password = await hashPassword(DEFAULT_ADMIN.password);
      existing.role = DEFAULT_ADMIN.role;
      existing.restriction = DEFAULT_ADMIN.restriction;
      await existing.save();
      console.log(`🔄 Superadmin updated: ${DEFAULT_ADMIN.email}`);
    } else {
      console.log(`ℹ️ Superadmin already exists: ${DEFAULT_ADMIN.email} (use --force to reset)`);
    }
    return;
  }

  const hashedPassword = await hashPassword(DEFAULT_ADMIN.password);
  await AdminModel.create({
    username: DEFAULT_ADMIN.username,
    email: DEFAULT_ADMIN.email,
    password: hashedPassword,
    role: DEFAULT_ADMIN.role,
    restriction: DEFAULT_ADMIN.restriction,
  });
  console.log(`✅ Superadmin created: ${DEFAULT_ADMIN.email}`);
}

async function seedSiteSettings(forceReset) {
  const existing = await SettingModel.findOne();
  if (existing) {
    if (forceReset) {
      Object.assign(existing, DEFAULT_SETTINGS);
      await existing.save();
      console.log("🔄 Site settings updated");
    } else {
      console.log("ℹ️ Site settings already exist (use --force to reset)");
    }
    return;
  }

  await SettingModel.create(DEFAULT_SETTINGS);
  console.log("✅ Site settings created");
}

async function seedCMS(forceReset) {
  if (forceReset) {
    await CMSModel.deleteMany({
      identifier: { $in: ["privacy-policy", "terms-of-service", "about-us"] },
    });
  }
  const beforeCount = await CMSModel.countDocuments();
  await seedDefaultCMS();
  const afterCount = await CMSModel.countDocuments();

  if (afterCount > beforeCount) {
    console.log(`✅ CMS pages seeded (${afterCount - beforeCount} created)`);
  } else {
    console.log("ℹ️ CMS pages already exist (use --force to reset default pages)");
  }
}

async function seedEmailTemplates(forceReset) {
  for (const tpl of DEFAULT_EMAIL_TEMPLATES) {
    const existing = await EmailTemplateModel.findOne({ identifier: tpl.identifier });
    if (existing) {
      if (forceReset) {
        existing.subject = tpl.subject;
        existing.content = tpl.content;
        await existing.save();
        console.log(`🔄 Email template updated: ${tpl.identifier}`);
      } else {
        console.log(`ℹ️ Email template already exists: ${tpl.identifier} (use --force to reset)`);
      }
    } else {
      await EmailTemplateModel.create(tpl);
      console.log(`✅ Email template created: ${tpl.identifier}`);
    }
  }
}

async function runSeed() {
  try {
    await connectDB();
    const forceReset = process.argv.includes("--force");

    await seedAdmin(forceReset);
    await seedSiteSettings(forceReset);
    await seedCMS(forceReset);
    await seedEmailTemplates(forceReset);

    console.log("🎉 All seeds completed.");
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
