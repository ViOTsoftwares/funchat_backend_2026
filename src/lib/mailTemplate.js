import { EmailTemplateModel, SettingModel } from "../models/index.js";
import { sendEmail } from "../config/mail.js";

const replaceData = (text = "", variables = {}) => {
  try {
    let output = String(text ?? "");
    Object.keys(variables).forEach((key) => {
      const regex = new RegExp(`##${key}##`, "g");
      output = output.replace(regex, String(variables[key] ?? ""));
    });
    return output;
  } catch (error) {
    console.log("error on replaceData", error);
    return text;
  }
};

export const renderEmailTemplate = async (identifier, to, variables = {}) => {
  try {
    const template = await EmailTemplateModel.findOne({ identifier });
    if (!template) {
      throw new Error(`Template not found: ${identifier}`);
    }

    const setting = await SettingModel.findOne();
    const COMPANY_NAME = setting?.title || "FunChat";
    const SUPPORT_EMAIL = setting?.email || "";
    const CURRENT_YEAR = new Date().getFullYear();

    const mergedVariables = {
      ...variables,
      COMPANY_NAME,
      APP_NAME: variables.APP_NAME || COMPANY_NAME,
      CURRENT_YEAR,
      YEAR: variables.YEAR || CURRENT_YEAR,
      SUPPORT_EMAIL,
      OTP: variables.OTP || variables.OTP_CODE || "",
      OTP_CODE: variables.OTP_CODE || variables.OTP || "",
    };

    const subject = replaceData(template.subject, mergedVariables);
    const content = replaceData(template.content, mergedVariables);

    return await sendEmail(to, subject, content);
  } catch (error) {
    console.log("error on renderEmailTemplate", error);
  }
};
