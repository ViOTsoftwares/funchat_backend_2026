import express from "express";
import * as CommunityCrt from "../controllers/community.js";
import * as AdCrt from "../controllers/advertisement.js";
import * as SettingCrt from "../controllers/settings.js";
import * as CMSCrt from "../controllers/cms.js";
import * as UserAuthCrt from "../controllers/userAuth.js";
import * as GameCrt from "../controllers/game.js";
import * as BlogCrt from "../controllers/blog.js";
import { userAuthMiddleware } from "../middlewares/userAuth.js";

import { uploadCommunityImage } from "../lib/multer.js";

const router = express.Router();

// User Auth with OTP & Google
router.get("/auth/check-username", UserAuthCrt.CheckUsernameAvailability);
router.post("/auth/save-username", UserAuthCrt.SaveInitialUsername);
router.post("/auth/send-otp", UserAuthCrt.SendOtp);
router.post("/auth/verify-otp", UserAuthCrt.VerifyOtp);
router.post("/auth/google", UserAuthCrt.GoogleLogin);
router.get("/auth/google/redirect", UserAuthCrt.GoogleAuthInit);
router.get("/auth/google/callback", UserAuthCrt.GoogleAuthCallback);
router.get("/auth/me", userAuthMiddleware, UserAuthCrt.GetMe);
router.put("/auth/profile", userAuthMiddleware, UserAuthCrt.UpdateProfile);

// Community & Settings
router.get("/community", CommunityCrt.GetPublicCommunities);
router.post("/community/upload-image", userAuthMiddleware, uploadCommunityImage.single("image"), CommunityCrt.UploadCommunityImage);
router.get("/feature-control", SettingCrt.GetPublicFeatureControl);
router.get("/settings/community-media", SettingCrt.GetCommunityMediaSettings);
router.get("/settings", SettingCrt.GetPublicSetting);
router.get("/setting", SettingCrt.GetPublicSetting);

// CMS Pages
router.get("/cms", CMSCrt.GetPublicCMSList);
router.get("/cms/:identifier", CMSCrt.GetPublicCMSByIdentifier);

// Blogs
router.get("/blogs", BlogCrt.BlogList);
router.get("/blogs/:id", BlogCrt.OneBlog);

// Advertisements
router.get("/ads", AdCrt.GetPublicAds);
router.post("/ads/:id/impression", AdCrt.RecordAdImpression);
router.post("/ads/:id/click", AdCrt.RecordAdClick);

// Games & Status Control
router.get("/games", GameCrt.GetPublicGames);
router.get("/game/:slug", GameCrt.GetPublicGameBySlug);
router.get("/game/:slug/leaderboard", GameCrt.GetGameLeaderboard);
router.post("/game/:slug/score", GameCrt.SubmitGameScore);

export default router;
